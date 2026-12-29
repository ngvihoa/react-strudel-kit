import type { Engine } from './engine.js'
import type { StrudelError, StrudelErrorCode, StrudelInput, UseStrudelResult } from './types.js'

type Snapshot = Pick<UseStrudelResult, 'status' | 'error'>
type Dependencies = {
    createEngine: () => Promise<Engine>
    unlockAudio: () => Promise<void>
    isAudioRunning?: () => boolean
}

const idle: Snapshot = { status: 'idle', error: null }
const toError = (code: StrudelErrorCode, cause: unknown): StrudelError => ({
    code,
    message: cause instanceof Error ? cause.message : 'Không thể chạy pattern.',
    cause,
})

/** One transport per browser app; all consumers observe the same playback. */
export const createTransport = (dependencies: Dependencies) => {
    let snapshot = idle
    let engine: Engine | undefined
    let initializing: Promise<Engine> | undefined
    let revision = 0
    let queue = Promise.resolve()
    let cancelReadiness = () => {}
    let cancelPreparation: (() => void) | undefined
    const listeners = new Set<() => void>()

    const publish = (next: Snapshot) => {
        snapshot = next
        listeners.forEach((listener) => listener())
    }

    const ensureEngine = () => {
        if (engine) return Promise.resolve(engine)
        if (!initializing) {
            initializing = Promise.resolve().then(dependencies.createEngine).then(
                (value) => { engine = value; return value },
                (cause) => { initializing = undefined; throw cause },
            )
        }
        return initializing
    }

    const stopEngine = (): StrudelError | null => {
        try {
            engine?.stop()
            return null
        } catch (cause) {
            return toError('transport', cause)
        }
    }

    // A REPL can still install its pattern after Stop. Release the queue,
    // but never reuse the interrupted REPL for a new Play.
    const prepare = async (active: Engine, input: StrudelInput) => {
        const cancelled = new Promise<void>((resolve) => { cancelPreparation = resolve })
        try {
            await Promise.race([active.prepare(input), cancelled])
        } finally {
            cancelPreparation = undefined
        }
    }

    const interrupt = () => {
        cancelReadiness()
        const error = stopEngine()
        if (cancelPreparation) {
            cancelPreparation()
            cancelPreparation = undefined
            engine = undefined
            initializing = undefined
        }
        return error
    }

    const stop = () => {
        revision++
        const error = interrupt()
        publish(error ? { status: 'error', error } : idle)
    }

    const play = async (input: StrudelInput) => {
        if (!listeners.size) return
        const request = ++revision
        const current = () => revision === request && listeners.size > 0
        const stopError = interrupt()
        if (stopError) {
            publish({ status: 'error', error: stopError })
            return
        }
        publish(idle)
        const cancelled = new Promise<undefined>((resolve) => {
            cancelReadiness = () => resolve(undefined)
        })

        // Both operations start now, including resume() in the click handler.
        // Settle errors immediately, even while a previous request is draining.
        const ready = Promise.all([
            ensureEngine().catch((cause) => { throw toError('initialization', cause) }),
            (async () => dependencies.unlockAudio())()
                .catch((cause) => { throw toError('transport', cause) }),
        ]).then(
            ([value]) => ({ engine: value, error: null }),
            (error: StrudelError) => ({ engine: undefined, error }),
        )

        const operation = queue.then(async () => {
            const prepared = await Promise.race([ready, cancelled])
            if (!prepared || !current()) return
            if (prepared.error) {
                publish({ status: 'error', error: prepared.error })
                return
            }
            const activeEngine = prepared.engine
            let stage: StrudelErrorCode = input !== null && typeof input === 'object' && 'play' in input
                ? 'transport' : 'evaluation'
            try {
                await prepare(activeEngine, input)
                if (!current()) return
                stage = 'transport'
                if (dependencies.isAudioRunning?.() === false) throw new Error('Audio was interrupted before playback started')
                await activeEngine.start()
                if (!current()) {
                    // A scheduler start may finish after Stop or unmount.
                    stopEngine()
                    return
                }
                if (dependencies.isAudioRunning?.() === false) throw new Error('Audio was interrupted during playback startup')
                publish({ status: 'playing', error: null })
            } catch (cause) {
                if (activeEngine !== engine) return
                const cleanupError = stopEngine()
                if (current()) {
                    publish({ status: 'error', error: cleanupError ?? toError(stage, cause) })
                }
            }
        })
        queue = operation
        await operation
    }

    // Replace a running pattern without stopping or restarting the scheduler.
    // Updates share the Play queue and revision, so Stop/unmount still win.
    const update = async (input: StrudelInput) => {
        if (snapshot.status !== 'playing' || !engine || !listeners.size) return
        const activeEngine = engine
        const request = ++revision
        cancelReadiness()
        const current = () => revision === request && listeners.size > 0
        const operation = queue.then(async () => {
            if (!current()) return
            try {
                await prepare(activeEngine, input)
                if (current()) publish({ status: 'playing', error: null })
            } catch (cause) {
                if (!current()) return
                const code = input !== null && typeof input === 'object' && 'play' in input
                    ? 'transport' : 'evaluation'
                const cleanupError = stopEngine()
                publish({ status: 'error', error: cleanupError ?? toError(code, cause) })
            }
        })
        queue = operation
        await operation
    }

    const subscribe = (listener: () => void) => {
        listeners.add(listener)
        return () => {
            listeners.delete(listener)
            // Strict Mode can unsubscribe/re-subscribe; initialization is retained.
            if (!listeners.size) stop()
        }
    }

    return {
        subscribe,
        getSnapshot: () => snapshot,
        getServerSnapshot: () => idle,
        play,
        update,
        stop,
    }
}

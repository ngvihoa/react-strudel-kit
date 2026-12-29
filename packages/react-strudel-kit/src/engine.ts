import { toStrudelCode } from './serializer.js'
import type { StrudelInput } from './types.js'
import { attachOutputRuntime, beginOutputGeneration, retireOutputGeneration, watchAudioContext } from './audio-output.js'

type Web = typeof import('@strudel/web')
let web: Web | undefined
let loading: Promise<Web> | undefined
let gestureContext: AudioContext | undefined
const audioSetup = new WeakMap<AudioContext, Promise<void>>()

const loadWeb = (): Promise<Web> => {
    loading ??= import('@strudel/web').then((module) => {
        // A first Play can arrive before the runtime chunk. Reuse the context
        // resumed in that gesture before Strudel constructs its scheduler.
        if (gestureContext) module.setAudioContext(gestureContext)
        attachOutputRuntime(module)
        web = module
        return module
    }).catch((cause) => {
        loading = undefined
        throw cause
    })
    return loading
}

/** The version-specific Strudel boundary used by the shared transport. */
export type Engine = {
    prepare: (input: StrudelInput) => Promise<void>
    start: () => Promise<void>
    stop: () => void
}

export const createEngine = async (): Promise<Engine> => {
    const { initStrudel, getAudioContext } = await loadWeb()
    watchAudioContext(getAudioContext())
    const repl = await initStrudel()

    return {
        prepare: async (input) => {
            if (input !== null && typeof input === 'object' && 'play' in input) {
                // Native .play() does not expose its asynchronous completion.
                await repl.setPattern(input, false)
            } else {
                await repl.evaluate(toStrudelCode(input), false)
                // Strudel reports most evaluation failures through state.
                if (repl.state.evalError !== undefined) {
                    throw repl.state.evalError
                }
            }
        },
        start: async () => { beginOutputGeneration(); await repl.start() },
        stop: () => { try { repl.stop() } finally { retireOutputGeneration() } },
    }
}

/** Invoke from play() before awaiting initialization, preserving user activation. */
export const unlockAudio = async () => {
    // resume() must run before any import/await to preserve browser activation.
    const context = web ? web.getAudioContext() : (gestureContext ??= new AudioContext())
    watchAudioContext(context)
    await context.resume()
    const { initAudio } = await loadWeb()
    // Repeated worklet registration retains tasks in Chromium until the context closes.
    let ready = audioSetup.get(context)
    if (!ready) {
        ready = initAudio().catch(cause => {
            audioSetup.delete(context)
            throw cause
        })
        audioSetup.set(context, ready)
    }
    await ready
    if (context.state !== 'running') {
        throw new Error('Browser audio is unavailable. Try Play again from a user gesture.')
    }
}

/** Passive preparation may create a suspended context but never resumes or starts it. */
export async function getPreparationRuntime() {
    const module = await loadWeb()
    const context = module.getAudioContext()
    watchAudioContext(context)
    return { module, context }
}

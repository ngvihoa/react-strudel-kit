import type { AudioClock, AudioState, MasterVolumeOptions } from './types.js'

type Runtime = typeof import('@strudel/web')
let context: AudioContext | undefined
let runtime: Runtime | undefined
let output: GainNode | undefined
let ramp: { from: number; to: number; begin: number; end: number } | undefined
let snapshot: { audioState: AudioState; masterVolume: number; interruptionCount: number } = { audioState: 'uninitialized', masterVolume: 1, interruptionCount: 0 }
const listeners = new Set<() => void>()
const publish = () => listeners.forEach((listener) => listener())

export function watchAudioContext(next: AudioContext) {
    if (context === next) return
    context?.removeEventListener('statechange', stateChanged)
    context = next
    context.addEventListener('statechange', stateChanged)
    stateChanged()
}

function stateChanged() {
    const state = context?.state ?? 'uninitialized'
    if (state === snapshot.audioState) return
    snapshot = { ...snapshot, audioState: state, interruptionCount: snapshot.interruptionCount + (snapshot.audioState === 'running' && state !== 'running' ? 1 : 0) }
    publish()
}

export const getAudioSnapshot = () => snapshot
export const getServerAudioSnapshot = () => serverSnapshot
const serverSnapshot = { audioState: 'uninitialized' as const, masterVolume: 1, interruptionCount: 0 }
export const subscribeAudio = (listener: () => void) => {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
}
export const getAudioClock = (): AudioClock | null => context
    ? { state: context.state, currentTimeSeconds: context.currentTime, interruptionCount: snapshot.interruptionCount } : null
export function attachOutputRuntime(value: Runtime) { runtime = value }

function createOutput(web: Runtime, destination: AudioDestinationNode) {
    const create = () => web.getSuperdoughAudioController().output.destinationGain
    if (destination.maxChannelCount !== 0 || !(destination.channelCount > 0)) return create()

    // Superdough 1.3 assigns maxChannelCount unconditionally. Fixed WebKit
    // destinations reject even a write of the current count. Ignore only its
    // zero assignment on this node while the synchronous constructor runs.
    const count = destination.channelCount
    const own = Object.getOwnPropertyDescriptor(destination, 'channelCount')
    Object.defineProperty(destination, 'channelCount', {
        configurable: true,
        get: () => count,
        set: (value: number) => {
            if (value !== 0) throw new RangeError('Audio destination has a fixed channel count')
        },
    })
    try {
        return create()
    } finally {
        if (own) Object.defineProperty(destination, 'channelCount', own)
        else Reflect.deleteProperty(destination, 'channelCount')
    }
}

/** Every generation gets a new exported Superdough controller. Retired gains never reopen. */
export function beginOutputGeneration() {
    retireOutputGeneration()
    if (!runtime || !context) throw new Error('Audio runtime is not ready')
    runtime.setSuperdoughAudioController(undefined)
    output = createOutput(runtime, context.destination)
    output.gain.setValueAtTime(snapshot.masterVolume, context.currentTime)
    ramp = undefined
}

export function retireOutputGeneration() {
    const previous = output
    output = undefined
    ramp = undefined
    if (!previous || !context) return
    // Keep the old controller valid for async triggers that already captured it,
    // but permanently silence and detach its output, including orbit FX tails.
    previous.gain.cancelScheduledValues(context.currentTime)
    previous.gain.setValueAtTime(0, context.currentTime)
    previous.disconnect(context.destination)
}

export function setMasterVolume(volume: number, options: MasterVolumeOptions = {}) {
    const milliseconds = options.rampMs ?? 50
    if (!Number.isFinite(volume) || volume < 0 || volume > 1) throw new RangeError('Master volume must be in 0..1')
    if (!Number.isFinite(milliseconds) || milliseconds < 0 || milliseconds > 2000) throw new RangeError('Ramp must be in 0..2000 ms')
    if (output && context) {
        const now = context.currentTime
        const current = ramp
            ? now < ramp.end ? ramp.from + (ramp.to - ramp.from) * Math.max(0, (now - ramp.begin) / (ramp.end - ramp.begin)) : ramp.to
            : output.gain.value
        output.gain.cancelScheduledValues(now)
        output.gain.setValueAtTime(current, now)
        if (milliseconds === 0) output.gain.setValueAtTime(volume, now)
        else output.gain.linearRampToValueAtTime(volume, now + milliseconds / 1000)
        ramp = { from: current, to: volume, begin: now, end: now + milliseconds / 1000 }
    }
    snapshot = { ...snapshot, masterVolume: volume }
    publish()
}

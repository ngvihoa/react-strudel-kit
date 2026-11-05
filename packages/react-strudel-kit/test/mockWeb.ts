import { vi } from 'vitest'
import type { StrudelRepl } from '@strudel/web'

/** Models the small @strudel/web 1.3.0 boundary owned by this integration. */
export const createMockWeb = () => {
    const state: { evalError?: unknown } = {}
    const evaluate = vi.fn<StrudelRepl['evaluate']>(async () => {
        state.evalError = undefined
        return {}
    })
    const setPattern = vi.fn<StrudelRepl['setPattern']>(async () => ({}))
    const start = vi.fn(async () => {})
    const hush = vi.fn()
    const repl = { evaluate, setPattern, start, stop: hush, state }
    const audioContext = { state: 'running', currentTime: 0, destination: {}, resume: vi.fn(async () => {}), addEventListener: vi.fn(), removeEventListener: vi.fn() }
    const createOutput = () => ({ output: { destinationGain: {
        gain: { value: 1, setValueAtTime: vi.fn(), cancelScheduledValues: vi.fn(), linearRampToValueAtTime: vi.fn() },
        disconnect: vi.fn(),
    } } })
    let controller = createOutput()
    // The lazy adapter resumes a native context before its runtime import settles.
    vi.stubGlobal('AudioContext', vi.fn(function () { return audioContext }))
    return {
        evaluate,
        hush,
        initStrudel: vi.fn(async () => repl),
        initAudio: vi.fn(async () => {}),
        getAudioContext: vi.fn(() => audioContext),
        setAudioContext: vi.fn((context: AudioContext) => context),
        getSuperdoughAudioController: vi.fn(() => controller),
        setSuperdoughAudioController: vi.fn(() => { controller = createOutput() }),
        loadBuffer: vi.fn(async () => ({})),
        samples: vi.fn(async () => {}),
    }
}

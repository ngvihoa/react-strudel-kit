import { beforeEach, describe, expect, it, vi } from 'vitest'

beforeEach(() => { vi.resetModules() })
async function setup() {
    const api = await import('./audio-output')
    const context = Object.assign(new EventTarget(), { state: 'running', currentTime: 0, destination: {} })
    const controllers: ReturnType<typeof controller>[] = []
    function controller() {
        return { output: { destinationGain: {
            gain: { value: 1, cancelScheduledValues: vi.fn(), setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() },
            disconnect: vi.fn(),
        } } }
    }
    const runtime = {
        setSuperdoughAudioController: vi.fn(() => { controllers.push(controller()) }),
        getSuperdoughAudioController: () => controllers.at(-1)!,
    }
    api.watchAudioContext(context as unknown as AudioContext)
    api.attachOutputRuntime(runtime as unknown as typeof import('@strudel/web'))
    return { api, context, controllers }
}

describe('owned output generations', () => {
    it('stores volume without initializing audio and rejects invalid controls', async () => {
        const api = await import('./audio-output')
        api.setMasterVolume(0)
        expect(api.getAudioClock()).toBeNull()
        expect(api.getAudioSnapshot()).toEqual({ audioState: 'uninitialized', masterVolume: 0, interruptionCount: 0 })
        for (const value of [-1, 2, NaN, Infinity]) expect(() => api.setMasterVolume(value)).toThrow(RangeError)
        expect(() => api.setMasterVolume(0.5, { rampMs: -1 })).toThrow(RangeError)
        expect(api.getAudioSnapshot().masterVolume).toBe(0)
    })

    it('retires the old output permanently and preserves volume for a new generation', async () => {
        const { api, context, controllers } = await setup()
        api.setMasterVolume(0.7)
        api.beginOutputGeneration()
        const old = controllers[0].output.destinationGain
        api.retireOutputGeneration()
        expect(old.gain.setValueAtTime).toHaveBeenLastCalledWith(0, 0)
        expect(old.disconnect).toHaveBeenCalledExactlyOnceWith(context.destination)
        api.setMasterVolume(0.4)
        api.beginOutputGeneration()
        expect(controllers).toHaveLength(2)
        expect(controllers[1].output.destinationGain.gain.setValueAtTime).toHaveBeenCalledWith(0.4, 0)
        expect(old.gain.setValueAtTime).toHaveBeenLastCalledWith(0, 0)
    })

    it('replaces a linear ramp from the interpolated value instead of jumping to a stale value', async () => {
        const { api, context, controllers } = await setup()
        api.beginOutputGeneration()
        api.setMasterVolume(0, { rampMs: 1000 })
        context.currentTime = 0.4
        api.setMasterVolume(0.8, { rampMs: 100 })
        const gain = controllers[0].output.destinationGain.gain
        expect(gain.setValueAtTime).toHaveBeenLastCalledWith(0.6, 0.4)
        expect(gain.linearRampToValueAtTime).toHaveBeenLastCalledWith(0.8, 0.5)
        context.currentTime = 2
        api.setMasterVolume(0.3)
        expect(gain.setValueAtTime).toHaveBeenLastCalledWith(0.8, 2)
    })

    it('observes real state events once per context and exposes a pull clock without emitting ticks', async () => {
        const { api, context } = await setup()
        const listener = vi.fn()
        const unsubscribe = api.subscribeAudio(listener)
        api.watchAudioContext(context as unknown as AudioContext)
        context.currentTime = 4
        expect(api.getAudioClock()).toEqual({ state: 'running', currentTimeSeconds: 4, interruptionCount: 0 })
        expect(listener).not.toHaveBeenCalled()
        context.state = 'suspended'
        context.dispatchEvent(new Event('statechange'))
        expect(listener).toHaveBeenCalledOnce()
        expect(api.getAudioSnapshot().audioState).toBe('suspended')
        expect(api.getAudioSnapshot().interruptionCount).toBe(1)
        unsubscribe()
        context.state = 'closed'
        context.dispatchEvent(new Event('statechange'))
        expect(listener).toHaveBeenCalledOnce()
    })
})

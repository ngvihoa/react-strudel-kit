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
    return { api, context, controllers, runtime }
}

describe('owned output generations', () => {
    it.each([1, 2])('preserves a fixed %i-channel destination when WebKit reports a zero maximum', async channels => {
        const { api, context, runtime, controllers } = await setup()
        const write = vi.fn(() => { throw new Error('Channel count cannot be changed') })
        const prototype = Object.defineProperty({ maxChannelCount: 0 }, 'channelCount', { get: () => channels, set: write })
        const destination = Object.create(prototype)
        context.destination = destination
        const create = runtime.getSuperdoughAudioController
        runtime.getSuperdoughAudioController = () => {
            destination.channelCount = destination.maxChannelCount
            expect(destination.channelCount).toBe(channels)
            return create()
        }
        api.beginOutputGeneration()
        expect(write).not.toHaveBeenCalled()
        expect(() => { destination.channelCount = 0 }).toThrow('cannot be changed')
        api.retireOutputGeneration()
        expect(controllers[0].output.destinationGain.disconnect).toHaveBeenCalledWith(destination)
        api.beginOutputGeneration()
        expect(controllers).toHaveLength(2)
    })

    it('restores a fixed destination after controller creation throws', async () => {
        const { api, context, runtime } = await setup()
        const destination = { maxChannelCount: 0, channelCount: 2 }
        context.destination = destination
        runtime.getSuperdoughAudioController = () => {
            destination.channelCount = destination.maxChannelCount
            throw new Error('setup failed')
        }
        expect(() => api.beginOutputGeneration()).toThrow('setup failed')
        expect(destination.channelCount).toBe(2)
        destination.channelCount = 1
        expect(destination.channelCount).toBe(1)
    })

    it('keeps native channel selection on configurable outputs', async () => {
        const { api, context, runtime } = await setup()
        const destination = { maxChannelCount: 6, channelCount: 2 }
        context.destination = destination
        const create = runtime.getSuperdoughAudioController
        runtime.getSuperdoughAudioController = () => {
            destination.channelCount = destination.maxChannelCount
            return create()
        }
        api.beginOutputGeneration()
        expect(destination.channelCount).toBe(6)
    })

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

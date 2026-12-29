import { StrictMode } from 'react'
import { act, renderHook } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { evaluate, initStrudel } from '@strudel/web'
import { useStrudel } from './react'
import { watchAudioContext } from './audio-output'

vi.mock('@strudel/web', async () => {
    const { createMockWeb } = await import('../test/mockWeb')
    return createMockWeb()
})

it('shares one engine and transport across Strict Mode, consumers, and remounts', async () => {
    const first = renderHook(() => useStrudel(), { wrapper: StrictMode })
    const second = renderHook(() => useStrudel())

    await act(async () => {
        await first.result.current.play('note("c3")')
    })

    expect(initStrudel).toHaveBeenCalledOnce()
    expect(first.result.current.status).toBe('playing')
    expect(second.result.current.status).toBe('playing')
    const engine = await vi.mocked(initStrudel).mock.results[0].value
    vi.mocked(engine.stop).mockClear()

    first.unmount()
    expect(engine.stop).not.toHaveBeenCalled()
    expect(second.result.current.status).toBe('playing')

    act(() => second.result.current.stop())
    expect(second.result.current.status).toBe('idle')
    expect(engine.stop).toHaveBeenCalledOnce()

    await act(async () => {
        await second.result.current.play('note("d3")')
    })
    vi.mocked(engine.stop).mockClear()
    second.unmount()
    expect(engine.stop).toHaveBeenCalledOnce()

    const remounted = renderHook(() => useStrudel(), { wrapper: StrictMode })
    expect(remounted.result.current.status).toBe('idle')
    expect(initStrudel).toHaveBeenCalledOnce()
    remounted.unmount()
})

it('releases a pending preparation on interruption without restarting on resume', async () => {
    const player = renderHook(() => useStrudel())
    await act(() => player.result.current.play('note("c3")'))
    const context = Object.assign(new EventTarget(), { state: 'running', currentTime: 0 })
    let release!: () => void
    vi.mocked(evaluate).mockReturnValueOnce(new Promise<void>(resolve => { release = resolve }))
    vi.mocked(evaluate).mockClear()
    const updating = player.result.current.update('note("d3")')
    await vi.waitFor(() => expect(evaluate).toHaveBeenCalledWith('note("d3")', false))
    await act(async () => {
        watchAudioContext(context as unknown as AudioContext)
        context.state = 'suspended'
        context.dispatchEvent(new Event('statechange'))
        context.state = 'running'
        context.dispatchEvent(new Event('statechange'))
        await updating
    })
    expect(player.result.current.status).toBe('idle')
    const fresh = { state: {}, evaluate: vi.fn(), setPattern: vi.fn(), start: vi.fn(), stop: vi.fn() }
    vi.mocked(initStrudel).mockResolvedValueOnce(fresh)
    await act(() => player.result.current.play('note("e3")'))
    await act(async () => { release() })
    expect(fresh.evaluate).toHaveBeenCalledExactlyOnceWith('note("e3")', false)
    expect(fresh.stop).not.toHaveBeenCalled()
    expect(player.result.current.error).toBeNull()
    expect(player.result.current.status).toBe('playing')
    player.unmount()
})

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const runtime = vi.hoisted(() => ({ loadBuffer: vi.fn(), samples: vi.fn(), getPreparationRuntime: vi.fn() }))
vi.mock('./engine.js', () => ({ getPreparationRuntime: runtime.getPreparationRuntime }))
beforeEach(() => {
    vi.resetModules()
    runtime.loadBuffer.mockReset().mockResolvedValue({})
    runtime.samples.mockReset().mockResolvedValue(undefined)
    runtime.getPreparationRuntime.mockReset().mockResolvedValue({ module: runtime, context: {} })
    vi.stubGlobal('fetch', vi.fn(async () => new Response(new Uint8Array([1, 2]))))
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:prepared')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
})
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('bounded asset readiness', () => {
    it.each([undefined, '100', '20000000'])('stops reading oversized streams with length %s', async length => {
        const { prepareAssets } = await import('./assets')
        let reads = 0
        const cancel = vi.fn()
        const chunk = new Uint8Array(1024 * 1024)
        const body = new ReadableStream({
            pull(controller) {
                reads++
                controller.enqueue(reads === 17 ? chunk.subarray(0, 1) : chunk)
                if (reads === 20) controller.close()
            },
            cancel,
        }, { highWaterMark: 0 })
        vi.mocked(fetch).mockResolvedValueOnce(new Response(body, {
            headers: length ? { 'content-length': length } : {},
        }))
        const list = [{ id: 'tone', url: 'https://example.test/a.wav' }]
        await expect(prepareAssets(list)).rejects.toThrow('16 MiB')
        expect(reads).toBe(length === '20000000' ? 0 : 17)
        expect(cancel).toHaveBeenCalledOnce()
        expect(runtime.loadBuffer).not.toHaveBeenCalled()
        vi.mocked(fetch).mockResolvedValueOnce(new Response(new Uint8Array(16 * 1024 * 1024)))
        await prepareAssets(list)
        expect(runtime.loadBuffer).toHaveBeenCalledOnce()
    })

    it('deduplicates fetch/decode and registers only after decoding completes', async () => {
        const { prepareAssets } = await import('./assets')
        let decoded!: () => void
        runtime.loadBuffer.mockReturnValueOnce(new Promise<void>((resolve) => { decoded = resolve }))
        const catalog = [{ id: 'tone_v1', url: 'https://example.test/tone.wav' }]
        const first = prepareAssets(catalog)
        const second = prepareAssets(catalog)
        await vi.waitFor(() => expect(runtime.loadBuffer).toHaveBeenCalledOnce())
        expect(runtime.samples).not.toHaveBeenCalled()
        decoded()
        await Promise.all([first, second])
        expect(fetch).toHaveBeenCalledOnce()
        expect(runtime.samples).toHaveBeenCalledExactlyOnceWith({ tone_v1: ['blob:prepared'] })
        await prepareAssets(catalog)
        expect(fetch).toHaveBeenCalledOnce()
        await expect(prepareAssets([{ id: 'tone_v1', url: 'https://example.test/other.wav' }])).rejects.toThrow('already bound')
    })

    it('permits retry after HTTP or decode failure without caching a poisoned URL', async () => {
        const { prepareAssets } = await import('./assets')
        const catalog = [{ id: 'tone_v1', url: 'https://example.test/tone.wav' }]
        vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 404 }))
        await expect(prepareAssets(catalog)).rejects.toThrow('HTTP 404')
        runtime.loadBuffer.mockRejectedValueOnce(new Error('decode failed'))
        await expect(prepareAssets(catalog)).rejects.toThrow('decode failed')
        expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:prepared')
        await prepareAssets(catalog)
        expect(fetch).toHaveBeenCalledTimes(3)
        expect(runtime.samples).toHaveBeenCalledOnce()
    })

    it('validates the whole batch before fetching, and abort only cancels that caller', async () => {
        const { prepareAssets } = await import('./assets')
        const catalog = [{ id: 'tone_v1', url: 'https://example.test/tone.wav' }]
        await expect(prepareAssets([...catalog, { id: 'bad id', url: 'file:///tmp/a' }])).rejects.toThrow()
        expect(fetch).not.toHaveBeenCalled()
        const abort = new AbortController()
        const waiting = prepareAssets(catalog, { signal: abort.signal })
        abort.abort()
        await expect(waiting).rejects.toHaveProperty('name', 'AbortError')
        await prepareAssets(catalog)
        expect(fetch).toHaveBeenCalledOnce()
        expect(runtime.samples).toHaveBeenCalledOnce()
    })
})

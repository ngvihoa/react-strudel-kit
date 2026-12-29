import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const runtime = vi.hoisted(() => ({ loadBuffer: vi.fn(), samples: vi.fn(), getPreparationRuntime: vi.fn() }))
vi.mock('./engine.js', () => ({ getPreparationRuntime: runtime.getPreparationRuntime }))
beforeEach(() => {
    vi.resetModules()
    runtime.loadBuffer.mockReset().mockImplementation((_url, decoder) => decoder.decodeAudioData(new ArrayBuffer(1)))
    runtime.samples.mockReset().mockResolvedValue(undefined)
    runtime.getPreparationRuntime.mockReset().mockResolvedValue({ module: runtime, context: {
        decodeAudioData: vi.fn().mockResolvedValue({ length: 1, numberOfChannels: 1 }),
    } })
    vi.stubGlobal('fetch', vi.fn(async () => new Response(new Uint8Array([1, 2]))))
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:prepared')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
})
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('bounded asset readiness', () => {
    it('shares two preparation slots across batches and reserves IDs before queuing', async () => {
        const { prepareAssets } = await import('./assets')
        let release!: () => void
        const busy = new Promise<void>(resolve => { release = resolve })
        runtime.loadBuffer.mockImplementation(async (_url, decoder) => {
            await busy
            return decoder.decodeAudioData(new ArrayBuffer(1))
        })
        const list = Array.from({ length: 64 }, (_, i) => ({ id: 'tone' + i, url: 'https://example.test/' + i }))
        const first = prepareAssets(list.slice(0, 1))
        const rest = prepareAssets(list.slice(1))
        await vi.waitFor(() => expect(runtime.loadBuffer).toHaveBeenCalled())
        expect(fetch).toHaveBeenCalledTimes(2)
        await expect(prepareAssets([{ id: 'overflow', url: list[0].url }])).rejects.toThrow('64')
        release()
        await Promise.all([first, rest])
        expect(runtime.samples).toHaveBeenCalledTimes(64)
    })

    it('rejects excess PCM before Strudel caches it and releases the failed reservation', async () => {
        const { prepareAssets } = await import('./assets')
        const decodeAudioData = vi.fn()
            .mockResolvedValueOnce({ length: 16 * 1024 * 1024 - 1, numberOfChannels: 2 })
            .mockResolvedValueOnce({ length: 2, numberOfChannels: 2 })
            .mockResolvedValueOnce({ length: 1, numberOfChannels: 2 })
        runtime.getPreparationRuntime.mockResolvedValue({ module: runtime, context: { decodeAudioData } })
        const sample = (id: string) => [{ id, url: 'https://example.test/' + id }]
        await prepareAssets(sample('first'))
        await expect(prepareAssets(sample('second'))).rejects.toThrow('128 MiB')
        expect(runtime.samples).toHaveBeenCalledOnce()
        expect(URL.revokeObjectURL).toHaveBeenCalledOnce()
        await prepareAssets(sample('second'))
        expect(runtime.samples).toHaveBeenCalledTimes(2)
    })

    it('admits only one of two concurrent 16 MiB streams when 48 MiB is retained', async () => {
        const { prepareAssets } = await import('./assets')
        const chunk = new Uint8Array(1024 * 1024)
        const reads: number[] = []
        vi.mocked(fetch).mockImplementation(async () => {
            const index = reads.push(0) - 1
            let remaining = 16
            return new Response(new ReadableStream({
                pull(controller) {
                    reads[index]++
                    controller.enqueue(chunk)
                    if (--remaining === 0) controller.close()
                },
            }, { highWaterMark: 0 }), { headers: { 'content-length': '16777216' } })
        })
        const sample = (id: string) => [{ id, url: 'https://example.test/' + id }]
        for (const id of ['a', 'b', 'c']) await prepareAssets(sample(id))
        const results = await Promise.allSettled([prepareAssets(sample('d')), prepareAssets(sample('e'))])
        expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(1)
        expect(results.find(result => result.status === 'rejected')?.reason).toEqual(new RangeError('Encoded samples exceed 64 MiB'))
        expect(runtime.loadBuffer).toHaveBeenCalledTimes(4)
        expect(runtime.samples).toHaveBeenCalledTimes(4)
        expect(reads).toEqual([16, 16, 16, 16, 0])
        expect(vi.mocked(URL.createObjectURL).mock.calls.map(([blob]) => (blob as Blob).size))
            .toEqual(Array(4).fill(16 * 1024 * 1024))
    })

    it('charges unknown-length chunks against other batches and returns bytes on rejection', async () => {
        const { prepareAssets } = await import('./assets')
        const sample = (id: string) => [{ id, url: 'https://example.test/' + id }]
        const chunk = new Uint8Array(1024 * 1024)
        const stream = (count: number, cancel?: () => void) => new Response(new ReadableStream({
            pull(controller) {
                controller.enqueue(chunk)
                if (--count === 0) controller.close()
            },
            cancel,
        }, { highWaterMark: 0 }))
        for (const id of ['a', 'b', 'c', 'd']) {
            vi.mocked(fetch).mockResolvedValueOnce(stream(id === 'd' ? 15 : 16))
            await prepareAssets(sample(id))
        }
        const cancel = vi.fn()
        vi.mocked(fetch).mockResolvedValueOnce(stream(3, cancel))
        await expect(prepareAssets(sample('e'))).rejects.toThrow('64 MiB')
        expect(cancel).toHaveBeenCalledOnce()
        expect(runtime.getPreparationRuntime).toHaveBeenCalledTimes(4)
        vi.mocked(fetch).mockResolvedValueOnce(stream(1))
        await prepareAssets(sample('e'))
        expect(runtime.samples).toHaveBeenCalledTimes(5)
    })

    it('returns both budgets after failed registration', async () => {
        const { prepareAssets } = await import('./assets')
        runtime.getPreparationRuntime.mockResolvedValue({ module: runtime, context: {
            decodeAudioData: async () => ({ length: 16 * 1024 * 1024, numberOfChannels: 2 }),
        } })
        const full = new Uint8Array(16 * 1024 * 1024)
        vi.mocked(fetch).mockImplementation(async () => new Response(full))
        const list = [{ id: 'tone', url: 'https://example.test/tone.wav' }]
        for (let i = 0; i < 4; i++) {
            runtime.samples.mockRejectedValueOnce(new Error('register failed'))
            await expect(prepareAssets(list)).rejects.toThrow('register failed')
        }
        await prepareAssets(list)
        expect(URL.revokeObjectURL).toHaveBeenCalledTimes(4)
    })

    it('releases unused header bytes and rolls back failed runtime setup', async () => {
        const { prepareAssets } = await import('./assets')
        vi.mocked(fetch).mockImplementation(async () => new Response(new Uint8Array([1]), {
            headers: { 'content-length': '16777216' },
        }))
        for (let i = 0; i < 5; i++) {
            await prepareAssets([{ id: 'small' + i, url: 'https://example.test/' + i }])
        }
        const full = new Uint8Array(16 * 1024 * 1024)
        vi.mocked(fetch).mockImplementation(async () => new Response(full))
        const list = [{ id: 'retry', url: 'https://example.test/retry' }]
        for (let i = 0; i < 4; i++) {
            runtime.getPreparationRuntime.mockRejectedValueOnce(new Error('unavailable'))
            await expect(prepareAssets(list)).rejects.toThrow('unavailable')
        }
        await prepareAssets(list)
        expect(runtime.samples).toHaveBeenCalledTimes(6)
    })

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
        const pending = new Promise<void>((resolve) => { decoded = resolve })
        runtime.loadBuffer.mockImplementationOnce(async (_url, decoder) => {
            await pending
            return decoder.decodeAudioData(new ArrayBuffer(1))
        })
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
        let release!: (response: Response) => void
        vi.mocked(fetch).mockReturnValueOnce(new Promise(resolve => { release = resolve }))
        const waiting = prepareAssets(catalog, { signal: abort.signal })
        const other = prepareAssets(catalog)
        abort.abort()
        await expect(waiting).rejects.toHaveProperty('name', 'AbortError')
        expect(runtime.loadBuffer).not.toHaveBeenCalled()
        release(new Response(new Uint8Array([1, 2])))
        await other
        await prepareAssets(catalog)
        expect(fetch).toHaveBeenCalledOnce()
        expect(runtime.loadBuffer).toHaveBeenCalledOnce()
        expect(runtime.samples).toHaveBeenCalledOnce()
    })
})

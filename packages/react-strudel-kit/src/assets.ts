import { getPreparationRuntime } from './engine.js'
import type { AudioAsset } from './types.js'

const assets = new Map<string, { url: string; ready: Promise<void> }>()
const MAX_BYTES = 16 * 1024 * 1024
let encodedBytes = 0
let decodedBytes = 0
let availableSlots = 2
const waiting: Array<() => void> = []

async function prepareSample(id: string, url: string) {
    if (availableSlots) availableSlots--
    else await new Promise<void>(resolve => waiting.push(resolve))
    try {
        const response = await fetch(url)
        if (!response.ok) {
            void response.body?.cancel().catch(() => {})
            throw new Error(`Asset ${id}: HTTP ${response.status}`)
        }
        const sample = await readSample(response)
        let blob: string | undefined
        let reserved = 0
        try {
            const { module, context } = await getPreparationRuntime()
            const source = URL.createObjectURL(sample)
            blob = source
            // Strudel 1.3.0 permanently caches what the decoder returns. Check
            // PCM size and register here so a rejected buffer never enters that cache.
            await module.loadBuffer(source, {
                async decodeAudioData(bytes) {
                    const buffer = await context.decodeAudioData(bytes)
                    const size = buffer.length * buffer.numberOfChannels * Float32Array.BYTES_PER_ELEMENT
                    if (decodedBytes + size > 128 * 1024 * 1024) throw new RangeError('Decoded samples exceed 128 MiB')
                    decodedBytes += size
                    reserved = size
                    await module.samples({ [id]: [source] })
                    return buffer
                },
            }, id)
        } catch (cause) {
            encodedBytes -= sample.size
            decodedBytes -= reserved
            if (blob) URL.revokeObjectURL(blob)
            throw cause
        }
    } finally {
        const next = waiting.shift()
        if (next) next()
        else availableSlots++
    }
}

async function readSample(response: Response) {
    const reader = response.body?.getReader()
    if (!reader) throw new Error('Asset has no response body')
    const chunks: Uint8Array<ArrayBuffer>[] = []
    let size = 0
    let reserved = 0
    // Charge the header first, then extend the reservation if the stream is larger.
    const reserve = (bytes: number) => {
        if (bytes > MAX_BYTES) throw new Error('Asset exceeds 16 MiB')
        const delta = bytes - reserved
        if (encodedBytes + delta > 64 * 1024 * 1024) throw new RangeError('Encoded samples exceed 64 MiB')
        encodedBytes += delta
        reserved = bytes
    }
    try {
        const length = response.headers.get('content-length')
        if (length && /^\d+$/.test(length)) reserve(Number(length))
        while (true) {
            const { done, value } = await reader.read()
            if (done) {
                reserve(size)
                return new Blob(chunks)
            }
            size += value.byteLength
            if (size > reserved) reserve(size)
            chunks.push(new Uint8Array(value))
        }
    } catch (cause) {
        encodedBytes -= reserved
        void reader.cancel().catch(() => {})
        throw cause
    } finally {
        reader.releaseLock()
    }
}

function waitFor<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
    if (!signal) return promise
    if (signal.aborted) return Promise.reject(signal.reason ?? new DOMException('Aborted', 'AbortError'))
    return new Promise((resolve, reject) => {
        const abort = () => reject(signal.reason ?? new DOMException('Aborted', 'AbortError'))
        signal.addEventListener('abort', abort, { once: true })
        promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort))
    })
}

/** Fetch + decode + register a bounded, immutable sample catalog without autoplay.
 * Aborting cancels the caller's wait; shared preparation may finish and warm the cache.
 */
export async function prepareAssets(catalog: readonly AudioAsset[], options: { signal?: AbortSignal } = {}) {
    if (options.signal?.aborted) throw options.signal.reason ?? new DOMException('Aborted', 'AbortError')
    if (catalog.length > 64) throw new RangeError('At most 64 assets per preparation')
    const ids = new Set<string>()
    for (const asset of catalog) {
        if (!/^[a-zA-Z][\w-]{0,79}$/.test(asset.id) || ids.has(asset.id)) throw new Error('Invalid or duplicate asset ID')
        ids.add(asset.id)
        const url = new URL(asset.url, globalThis.location?.href)
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Assets must use HTTP(S) URLs')
        const existing = assets.get(asset.id)
        if (existing && existing.url !== url.href) throw new Error('Asset ID is already bound to another URL')
    }
    if (assets.size + catalog.filter((asset) => !assets.has(asset.id)).length > 64) throw new RangeError('Asset cache holds at most 64 IDs')
    await waitFor(Promise.all(catalog.map((asset) => {
        const url = new URL(asset.url, globalThis.location?.href).href
        const existing = assets.get(asset.id)
        if (existing) return existing.ready
        const ready = prepareSample(asset.id, url).catch((cause: unknown) => { assets.delete(asset.id); throw cause })
        assets.set(asset.id, { url, ready })
        return ready
    })), options.signal)
}

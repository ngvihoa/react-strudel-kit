import { useSyncExternalStore } from 'react'
import { createEngine, unlockAudio } from './engine.js'
import { createTransport } from './transport.js'
import type { UseStrudelResult } from './types.js'
import { getAudioClock, getAudioSnapshot, getServerAudioSnapshot, setMasterVolume, subscribeAudio } from './audio-output.js'
import { prepareAssets } from './assets.js'

const transport = createTransport({ createEngine, unlockAudio, isAudioRunning: () => getAudioClock()?.state === 'running' })

let seenInterruption = 0
subscribeAudio(() => {
    const count = getAudioSnapshot().interruptionCount
    if (count !== seenInterruption) {
        seenInterruption = count
        // Also cancel a pending prepare, not just an acknowledged scheduler.
        transport.stop()
    }
})

/** Controls Strudel playback; editor state and persistence belong to the app. */
export const useStrudel = (): UseStrudelResult => {
    const snapshot = useSyncExternalStore(transport.subscribe, transport.getSnapshot, transport.getServerSnapshot)
    const audio = useSyncExternalStore(subscribeAudio, getAudioSnapshot, getServerAudioSnapshot)
    return { ...snapshot, ...audio, play: transport.play, update: transport.update, stop: transport.stop,
        setMasterVolume, getAudioClock, prepareAssets }
}

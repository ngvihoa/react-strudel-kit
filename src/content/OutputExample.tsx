'use client'

import { useState } from 'react'
import { chain, fn, pitch, sample } from 'react-strudel-kit'
import { useStrudel } from 'react-strudel-kit/react'

const tone = chain(fn('note', pitch('c4')), fn('instrument', sample('sine')), fn('gain', 0.2))
const chime = chain(fn('sample', sample('chime_v1')), fn('gain', 0.4))

export function OutputExample() {
  const { play, stop, status, error, prepareAssets, audioState, interruptionCount, getAudioClock } = useStrudel()
  const [time, setTime] = useState<number>()
  const [load, setLoad] = useState<'idle' | 'loading' | 'ready' | 'failed'>('idle')
  const [startedAt, setStartedAt] = useState<number>()
  const closed = audioState === 'closed'

  async function prepare() {
    setLoad('loading')
    try {
      await prepareAssets([{ id: 'chime_v1', url: '/chime.wav' }])
      setLoad('ready')
    } catch {
      setLoad('failed')
    }
  }

  function start(pattern: typeof tone | typeof chime) {
    setStartedAt(interruptionCount)
    void play(pattern)
  }

  return (
    <div role="group" aria-label="Audio clock example">
      <button type="button" className="play-button" disabled={closed} onClick={() => start(tone)}>Play tone</button>
      <button type="button" className="reset-button" disabled={closed || load === 'loading' || load === 'ready'}
        onClick={prepare}>{load === 'loading' ? 'Loading…' : load === 'ready' ? 'Sample ready' : 'Prepare sample'}</button>
      <button type="button" className="play-button" disabled={closed || load !== 'ready'}
        onClick={() => start(chime)}>Play sample</button>
      <button type="button" className="stop-button" onClick={() => { setStartedAt(undefined); stop() }}>Stop</button>
      <button type="button" className="reset-button"
        onClick={() => setTime(getAudioClock()?.currentTimeSeconds)}>Read clock</button>
      <output>{status} · {audioState} · {interruptionCount} interruptions · {time?.toFixed(2) ?? '—'} s</output>
      {load === 'failed' && <p role="alert">Could not load chime.wav. Check the file and try Prepare sample again.</p>}
      {closed ? <p role="alert">Audio closed. Reload this page to play again.</p>
        : startedAt !== undefined && interruptionCount !== startedAt &&
          <p role="status">Audio interrupted. Press Play tone or Play sample to restart.</p>}
      {error && <p role="alert">{error.message}</p>}
    </div>
  )
}

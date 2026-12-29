'use client'

import { useState } from 'react'
import { chain, fn, pitch, sample } from 'react-strudel-kit'
import { useStrudel } from 'react-strudel-kit/react'

const tone = chain(fn('note', pitch('c4')), fn('instrument', sample('sine')), fn('gain', 0.2))

export function OutputExample() {
  const { play, stop, error, audioState, interruptionCount, getAudioClock } = useStrudel()
  const [time, setTime] = useState<number>()

  return (
    <div role="group" aria-label="Audio clock example">
      <button type="button" className="play-button" onClick={() => void play(tone)}>Play</button>
      <button type="button" className="stop-button" onClick={stop}>Stop</button>
      <button type="button" className="reset-button"
        onClick={() => setTime(getAudioClock()?.currentTimeSeconds)}>Read clock</button>
      <output>{audioState} · {interruptionCount} interruptions · {time?.toFixed(2) ?? '—'} s</output>
      {error && <p role="alert">{error.message}</p>}
    </div>
  )
}

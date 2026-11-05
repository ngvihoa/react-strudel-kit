import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { chain, fn, pitch, sample, toStrudelCode } from 'react-strudel-kit'
import { useStrudel } from 'react-strudel-kit/react'

const makeTone = (note: 'c4' | 'g4') => chain(
  fn('note', pitch(note)),
  fn('instrument', sample('sine')),
  fn('gain', 0.1),
  fn('decay', 0.05),
  fn('sustain', 0),
  fn('cpm', 240),
)
const low = makeTone('c4')
const high = makeTone('g4')
const long = chain(fn('note', pitch('c2')), fn('instrument', sample('sine')), fn('gain', 0.08),
  fn('sustain', 1), fn('release', 5), fn('room', 0.3), fn('slow', 4), fn('cpm', 15))
const highHeld = chain(fn('note', pitch('c6')), fn('instrument', sample('sine')), fn('gain', 0.08), fn('release', 0.1), fn('cpm', 60))
const silence = fn('silence')
const preparedSample = chain(fn('sample', sample('fixture_v1')), fn('gain', 0.12), fn('cpm', 60))

export function Player() {
  const { play, update, stop, status, error, masterVolume, setMasterVolume, audioState, prepareAssets, getAudioClock } = useStrudel()
  const [updates, setUpdates] = useState(0)
  const [assetState, setAssetState] = useState('idle')
  const [clock, setClock] = useState('null')
  async function prepare(retry = false, abort = false) {
    const controller = new AbortController()
    setAssetState('preparing')
    const waiting = prepareAssets([{ id: retry ? 'retry_v1' : 'fixture_v1', url: retry ? '/fixture-retry.wav' : '/fixture-tone.wav' }], { signal: controller.signal })
    if (abort) controller.abort()
    try { await waiting; setAssetState('ready') }
    catch (cause) { setAssetState(cause instanceof DOMException && cause.name === 'AbortError' ? 'aborted' : 'error') }
  }

  return (
    <>
      <button onClick={() => void play(low)}>Play</button>
      <button onClick={async () => { await update(high); setUpdates(value => value + 1) }}>Update</button>
      <button onClick={stop}>Stop</button>
      <button onClick={() => void play(long)}>Long tone</button>
      <button onClick={() => void play(highHeld)}>High tone</button>
      <button onClick={() => void play(silence)}>Silent pattern</button>
      <button onClick={() => setMasterVolume(0, { rampMs: 20 })}>Master mute</button>
      <button onClick={() => setMasterVolume(0.5, { rampMs: 20 })}>Master half</button>
      <button onClick={() => setMasterVolume(1, { rampMs: 20 })}>Master full</button>
      <button onClick={() => void prepare()}>Prepare sample</button>
      <button onClick={() => void prepare(true)}>Prepare retry sample</button>
      <button onClick={() => void prepare(false, true)}>Abort asset wait</button>
      <button disabled={assetState !== 'ready'} onClick={() => void play(preparedSample)}>Sample</button>
      <button onClick={() => setClock(JSON.stringify(getAudioClock()))}>Read clock</button>
      <output aria-label="Asset state">{assetState}</output>
      <output aria-label="Clock">{clock}</output>
      <output aria-label="Audio state">{audioState}</output>
      <output aria-label="Master volume">{masterVolume}</output>
      <output aria-label="Playback">{status}</output>
      <output aria-label="Update">{updates}</output>
      {error && <p role="alert">{error.message}</p>}
    </>
  )
}

export function App() {
  const [mounted, setMounted] = useState(true)
  return (
    <>
      <pre>{toStrudelCode(low)}</pre>
      {mounted ? <Player /> : <p>Unmounted</p>}
      <button onClick={() => setMounted(false)}>Unmount player</button>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

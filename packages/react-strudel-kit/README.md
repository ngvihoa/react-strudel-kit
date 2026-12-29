# React Strudel Kit

[![React Strudel Kit](https://raw.githubusercontent.com/ngvihoa/react-strudel-kit/main/packages/react-strudel-kit/assets/rsk-logo.png)](https://react-strudel-kit.vercel.app/)

Typed Strudel pattern composition and a shared React playback hook. Strudel owns
the pattern engine and audio scheduler; this kit adds typed builders, serializers
and React lifecycle integration.

[Website](https://react-strudel-kit.vercel.app/) ·
[Learn](https://react-strudel-kit.vercel.app/learn/first-song) ·
[API reference](https://react-strudel-kit.vercel.app/api) ·
[GitHub](https://github.com/ngvihoa/react-strudel-kit) ·
[Report an issue](https://github.com/ngvihoa/react-strudel-kit/issues)

## Installation

For the stable release (0.1.1), run this in an existing React app:

```sh
npm install react-strudel-kit
```

The first player below works on both 0.1.1 and 0.2. The new output controls
and sample preparation require the **0.2 preview**. Check the
[published versions](https://www.npmjs.com/package/react-strudel-kit?activeTab=versions)
first. Once the `next` tag is available, install the preview with:

```sh
npm install react-strudel-kit@next
```

To reproduce this specific preview once published, use
`npm install --save-exact react-strudel-kit@0.2.0-rc.2`.

## Play a typed pattern

```tsx
import { chain, fn, pitch, sample, sequence } from 'react-strudel-kit'
import { useStrudel } from 'react-strudel-kit/react'

const melody = chain(
  fn('note', sequence(pitch('c4'), pitch('e4'), pitch('g4'), pitch('b4'))),
  fn('instrument', sample('triangle')),
  fn('gain', 0.3),
  fn('cpm', 30),
)

export function Player() {
  const { play, stop, status, error } = useStrudel()

  return (
    <>
      <button onClick={() => void play(melody)}>Play</button>
      <button onClick={stop}>Stop</button>
      <output>{status}</output>
      {error && <p role="alert">{error.message}</p>}
    </>
  )
}
```

## Upgrading from 0.1.1

Keep your imports and existing `play`, `update` and `stop` calls.

- If your mixer multiplies every track by a master level, remove that
  multiplier when you connect the slider to `setMasterVolume`. Leave each
  track’s own gain in the pattern.
- Stop now silences held notes and effect tails on the default output.
  Use a volume ramp to fade a held note while the pattern keeps running.
- Replace any automatic restart on focus with a Play button. After an
  interruption, a new user gesture is required even if the context is running.
- Existing synth patterns need no sample setup. For your own files, prepare
  them before enabling Play as shown in the [sample player](#prepare-a-sample-and-recover-playback).

## Playback contract

- Call `play(input)` in a click or keyboard gesture to unlock browser audio.
  Inputs can be raw Strudel code, a typed `PatternExpression` or a native pattern.
- `update(input)` replaces a running pattern without restarting the scheduler;
  it does nothing while stopped.
- `stop()` also cancels pending playback. Unmounting the final hook consumer stops
  playback. All hook consumers share one transport and observe the same status/error.
- The runtime loads on first Play or explicit sample preparation. Mounting
  does not start audio. The shared engine/context remain available after unmount.
- Built-in synths work without sample downloads; this kit does not load sample banks.

### Output and readiness (0.2 prerelease API)

`useStrudel()` also exposes:

| Member | Meaning |
| --- | --- |
| `masterVolume`, `setMasterVolume(value, { rampMs })` | Shared output volume in 0–1; default ramp 50 ms, allowed 0–2000 ms |
| `audioState` | Actual context state, or `uninitialized`; separate from operation `status` |
| `interruptionCount` | Counts observed exits from running, including those followed by a quick resume |
| `getAudioClock()` | Pull the context time in seconds, state and interruption count; `null` before initialization |
| `prepareAssets(catalog, { signal })` | Fetch, decode and register named samples without starting sources or calling audio resume |

Changing volume before Play does not initialize audio. Volume applies to held
voices and orbit effects in the default Superdough output. Stop permanently
retires that output; subsequent Play uses a fresh output so old voices cannot
return when volume rises. Old sources can finish inaudibly. Direct custom audio
outputs created outside Superdough are outside this contract.

Use trusted code only. Stop discards a pending pattern preparation so a new
Play can proceed. It cannot cancel side effects of arbitrary JavaScript such
as delayed calls to Strudel's shared tempo controls or native playback methods.

An observed interruption stops scheduling and cancels pending playback. It does
not automatically resume when the context returns to running; request Play from
a fresh gesture. A closed context requires reloading the page. `status` still
describes the operation, not proof that audio can be heard (volume may be zero).

```tsx
import { useStrudel } from 'react-strudel-kit/react'

export function AudioSettings() {
  const { masterVolume, setMasterVolume, audioState } = useStrudel()
  return (
    <label>
      Output volume ({audioState})
      <input type="range" min="0" max="1" step="0.01" value={masterVolume}
        onChange={event => setMasterVolume(Number(event.target.value))} />
    </label>
  )
}
```

Asset entries use `{ id, url }`; await preparation before playing patterns that
reference those sample IDs. IDs are immutable: use a new ID for another URL or
asset version. The page-lifetime catalog supports at most 64 IDs and HTTP(S)
assets up to 16 MiB of encoded bytes each. Two preparations can run at once.
Downloads and cached samples share a 64 MiB encoded budget. The catalog
allows 128 MiB of decoded PCM (frames × channels × 4 bytes).
Exceeding either total rejects with RangeError. Browser decoding may temporarily
use more memory. Failed requests can retry. Aborting
cancels that caller's wait; shared preparation may finish and warm the cache.
Preparation may create an AudioContext, but never calls resume or starts playback.
It prepares decoded samples, not arbitrary custom worklets or device readiness.
No automatic fade transition or crossfade is included.

## Prepare a sample and recover playback

Serve a short WAV at `/chime.wav` in your app, for example by placing it in
`public/` in a Vite project. For another origin, allow CORS. Choose a unique
ID that starts with a letter and contains up to 80 ASCII letters, digits,
underscores or hyphens.

Click **Prepare sample**, then **Play sample**. Keeping the clicks separate
preserves user activation while the file downloads. **Play tone** works
without the file. **Read clock** shows context time, which can continue after
Stop. The interruption count catches a suspend and resume between renders.

```tsx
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
```

## Typed composition

```ts
import { chain, fn, mini, patternCallback, toStrudelCode } from 'react-strudel-kit'

const melody = chain(
  fn('note', mini('c4 e4 g4 b4')),
  fn('lowPass', 900),
  fn('every', 4, patternCallback(fn('rev'))),
)

toStrudelCode(melody)
// note("c4 e4 g4 b4").lpf(900).every(4, x => x.rev())
```

`fn` validates names and argument types for the supported registry subset.
`mini()` validates syntax with Strudel's parser. Types do not check sample
availability, musical values or raw JavaScript code.

## Documentation

- [Usage, API boundaries and troubleshooting](https://github.com/ngvihoa/react-strudel-kit/blob/main/docs/usage.md)
- [Sound Cookbook](https://react-strudel-kit.vercel.app/cookbook/kick)
- [Runnable examples](https://react-strudel-kit.vercel.app/examples/simple-melody)
- [Interactive Playground](https://react-strudel-kit.vercel.app/playground)

## Compatibility

Requires React 18+ and an ESM-capable bundler. TypeScript declarations are included.
Playback needs a browser with Web Audio; use the hook in a browser/client component.
Use HTTPS or localhost. Playback has been checked in Chromium and Firefox on
Windows and WebKit on Linux. Safari and mobile devices can handle screen locks
and changes of audio output differently. Do not rely on background playback.
See the [usage guide](https://github.com/ngvihoa/react-strudel-kit/blob/main/docs/usage.md#compatibility)
for detailed compatibility information.

## License

AGPL-3.0-or-later. See [LICENSE](https://github.com/ngvihoa/react-strudel-kit/blob/main/LICENSE) and the
[Strudel integration guidance](https://strudel.cc/technical-manual/project-start/).
Strudel dependencies retain their own notices and licenses.

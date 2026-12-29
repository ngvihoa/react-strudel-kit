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

Install into an existing React application:

```sh
npm install react-strudel-kit
```

This README describes the 0.2 preview. Version 0.1.1 supports the first
player below but omits the output and sample preparation APIs. To use those
APIs, install a published 0.2 preview by its exact version when available.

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

## Playback contract

- Call `play(input)` in a click or keyboard gesture to unlock browser audio.
  Inputs can be raw Strudel code, a typed `PatternExpression` or a native pattern.
- `update(input)` replaces a running pattern without restarting the scheduler;
  it does nothing while stopped.
- `stop()` also cancels pending playback. Unmounting the final hook consumer stops
  playback. All hook consumers share one transport and observe the same status/error.
- The runtime loads on first Play. Mounting or changing state while stopped never
  starts audio. The shared engine/context remain available after unmount.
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
See the [usage guide](https://github.com/ngvihoa/react-strudel-kit/blob/main/docs/usage.md#compatibility)
for detailed compatibility information.

## License

AGPL-3.0-or-later. See [LICENSE](https://github.com/ngvihoa/react-strudel-kit/blob/main/LICENSE) and the
[Strudel integration guidance](https://strudel.cc/technical-manual/project-start/).
Strudel dependencies retain their own notices and licenses.

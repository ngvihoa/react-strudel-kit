# Usage guide

This guide describes the implemented API. [Design notes](README.md#historical-design-notes)
record earlier proposals and do not define the current contract.

## Installation

Install [react-strudel-kit](https://www.npmjs.com/package/react-strudel-kit)
into an existing React application:

```sh
npm install react-strudel-kit
```

The default install is 0.1.1. Its hook exposes `play`, `update`, `stop`,
`status` and `error`. The extra audio controls below require the 0.2 preview.

## Upgrade from 0.1.1

Check [published versions](https://www.npmjs.com/package/react-strudel-kit?activeTab=versions)
first. If you do not see the `next` tag yet, stay on 0.1.1.
Once the preview is tagged, install it in your React app:

```sh
npm install react-strudel-kit@next
```

To pin this candidate once published, use
`npm install --save-exact react-strudel-kit@0.2.0-rc.2`. Keep your imports
and current Play, Update and Stop handlers.

| In your 0.1.1 app | Change for the preview |
| --- | --- |
| A master slider multiplies each track’s gain | Remove the shared multiplier and call `setMasterVolume(level, { rampMs: 50 })` once. Keep track gain and mute logic in the pattern. |
| Stop allowed a long sound or reverb to ring out | Stop now silences the old default output. For a fade, change the volume while playing. The volume persists, so restore it before the next Play. |
| A focus or visibility listener restarts the song | Remove automatic restarts. Compare `interruptionCount` with its value at Play, then let the user press Play again. Reload if `audioState` is `closed`. |
| A pattern refers to samples by name | Register each file with `prepareAssets` first. Enable Play only after preparation succeeds. Existing synths need no preparation. |

To return to 0.1.1, remove uses of preview members before running
`npm install --save-exact react-strudel-kit@0.1.1`. See the
[changelog](../packages/react-strudel-kit/CHANGELOG.md) for each release.

## Entrypoints

| Import | Contents |
| --- | --- |
| `react-strudel-kit` | `fn`, registry, composition helpers, Mini-Notation AST/validation, serializers, public types |
| `react-strudel-kit/react` | `useStrudel` and transport/input/error types; browser-only |

The core entrypoint can build/serialize patterns without initializing audio.
The React entrypoint uses the Strudel browser bundle and is not an SSR entrypoint.
No provider is required: hooks share a module-level transport.

The playground defaults to an interactive **Mixer**, with Dance Monkey loaded.
React state controls tempo, master volume, per-part volume, mute/solo and the
pitched parts' waveform. It builds typed patterns and passes them to `play` or
`update`. The optional **Code editor** keeps an independent saved draft.

## Playback contract

```ts
import type { StrudelInput, UseStrudelResult } from 'react-strudel-kit'
```

`UseStrudelResult` exposes:

| Member | Contract |
| --- | --- |
| `play(input: StrudelInput): Promise<void>` | Queue the latest pattern and wait for its operation to settle |
| `update(input: StrudelInput): Promise<void>` | Replace the running pattern without restarting the scheduler; no-op while stopped |
| `stop(): void` | Stop playback, invalidate pending Play requests, and clear the current error |
| `status` | `idle`, `playing`, or `error` |
| `error` | `StrudelError` or `null` |
| `masterVolume`, `setMasterVolume(value, { rampMs })` | Output gain 0–1, optional linear ramp 0–2000 ms (default 50); independent of patterns |
| `audioState`, `interruptionCount` | Actual context state and monotonic count of observed exits from running |
| `getAudioClock()` | Current context time in seconds, state and interruption count; null before context initialization |
| `prepareAssets(catalog, { signal })` | Await fetch/decode/registration for immutable `{ id, url }` HTTP(S) sample entries; no autoplay/resume |

The output/state/readiness additions are the **0.2 prerelease API**. Stop now
permanently retires the previous default Superdough output, including its orbit
effects; later Play creates another output in the same realtime context. This
does not stop custom audio created outside that controller. Retired sources can
finish inaudibly, rather than being made audible by a subsequent volume change.
Volume can be set before initialization without creating a context, persists
across Play/Stop and final-consumer cleanup, and is not part of a saved pattern.

Context interruption cancels pending/running operations, including a pending
preparation after the context was running. Returning to running does not restart
the old scheduler. Compare `interruptionCount` with the count at the current
Play request so a rapid suspend/resume is not lost between React renders. A
closed context is retained as closed and requires a page reload. Do not treat
visibility alone, operation status, or cached analyser frames as audio liveness.

Asset preparation supports up to 64 IDs in a page-lifetime catalog, 16 MiB of
encoded bytes per asset, deduplicated requests and retry after fetch/decode
failure. At most two preparations run across all batches. Incoming data and
retained blobs share a 64 MiB encoded limit. A valid Content-Length reserves
space before reading. Streamed bytes increase that reservation if needed,
and unused space is returned at EOF. The catalog holds up to
128 MiB of decoded PCM (frames × channels × 4 bytes). Exceeding a catalog
budget rejects with RangeError. These limits exclude temporary browser copies
and peak decoder memory. An ID cannot be rebound to a different URL. Abort cancels only the
caller wait; shared fetch/decode can complete and cache the asset. Preparation
may construct a context but does not resume it or schedule sources. Await this
API before playing named samples; it does not inspect arbitrary raw code for
missing resources or guarantee readiness of custom worklets/effects/devices.
Automatic fade transitions and crossfade are not provided.

Input can be a raw Strudel code string, a `PatternExpression` built with this
package, or a native Strudel pattern. A native pattern is prepared through the
engine's `setPattern` API; its fire-and-forget `.play()` method is not invoked.

Explicit sample preparation can import the runtime and create the context
before Play. Otherwise the first Play loads the runtime. Mounting a component
does not start playback. Initialization is shared, including under React
Strict Mode. A failed initialization can be retried with Play. Browser audio is
resumed from the Play handler before awaiting initialization. Invoke Play from a
user gesture.
If the runtime is still downloading, the adapter creates and resumes a native
AudioContext immediately, then gives that same context to Strudel through its
`setAudioContext` API before constructing the scheduler. Later plays reuse it.

Requests are serialized. A newer request supersedes older pending requests;
only the current request may start playback. Stop also cancels a pending audio
resume, allowing a fresh gesture to try again. Stop, interruption, final unmount
or replacement Play during preparation discard that REPL. The next Play can
prepare on a fresh scheduler in the same context without waiting for the old one.
Only use trusted code. Strudel shares global functions and pattern methods across
REPLs. Cancellation cannot undo arbitrary JavaScript, including delayed calls to
global tempo setters or native playback methods. Prefer returning a pattern and
preparing external assets separately. A scheduler start
that settles after cancellation is stopped again.

Live updates share that queue and cancellation revision. They prepare a new
pattern without stopping, starting, or unlocking audio again. Status remains
`playing` during an update. Stop/unmount cancels pending updates; changing
controls after Stop never starts playback. A failed update stops playback and
reports its error; an explicit Play can retry.

The mixer uses `update` after playback starts, and replaces a pending initial
Play if controls change during startup. Updates take effect in the scheduler's
next scheduling window; they are not quantized to a beat/bar boundary. Changing
`cpm` rescales a pattern against the running clock, so tempo changes can move
the phrase position even though the scheduler is not restarted.

All mounted consumers observe the same status/error. Removing one consumer
leaves the others playing; removing the last consumer stops playback and
invalidates pending work. The shared engine and AudioContext used by Strudel are
retained for remounts, not closed by the hook.

`idle` also covers preparation before playback. The reference app tracks its
own “Starting…” feedback and leaves Stop available during that operation.

## Prepare a sample and handle interruptions

The [complete React player](../src/content/OutputExample.tsx) runs in the
[API reference](https://react-strudel-kit.vercel.app/api#react). For a Vite
app, copy [chime.wav](../public/chime.wav) to `public/chime.wav`, then
render `<OutputExample />` in a client component. The kit does not bundle
the WAV. Replace the URL and ID together when switching to your own file.

1. Press **Prepare sample**. The browser fetches and decodes the file. If
   preparation fails, check the response status, CORS and format, then retry.
   A rejected preparation is separate from the hook’s playback error.
2. Press **Play sample** to hear the registered sound, or **Play tone** for a
   synth. Calling Play after awaiting a download can lose browser activation.
3. Press **Read clock**, then **Stop**, then read again. The context clock
   can advance while the transport is idle. It does not measure song position.
4. If the browser suspends audio, wait for the interruption message and press
   Play again. Returning to the tab alone should leave playback idle. When the
   context is closed, reload the page before trying again.

Use an ASCII letter followed by up to 79 ASCII letters, digits, underscores or
hyphens for each ID. A relative URL resolves against the current page.
For a cancellable wait, pass `{ signal: controller.signal }` as the second
argument to `prepareAssets` and call `controller.abort()` on cleanup.

## Errors

Playback failures are returned in `error`, rather than thrown as the normal
`play()` error contract. Awaiting Play also resolves for a superseded request;
inspect `status` and `error` to render the current transport state.

| Error code | Meaning |
| --- | --- |
| `initialization` | Strudel could not initialize |
| `evaluation` | Typed serialization or code evaluation failed |
| `transport` | Audio resume, native pattern preparation, start, or stop failed |
| `unknown` | Reserved fallback in the public error type |

Errors include `message` and an optional original `cause`. Strudel can record an
evaluation error in engine state without rejecting its Promise; the adapter
checks that state before starting playback. Audio output errors only logged
internally by Strudel are not guaranteed to reach the hook.

## Factories and modifiers

`fn(name, ...args)` derives overloads from the runtime call contracts. Narrow a
dynamic name before calling it. Plain Mini-Notation strings must pass through
`mini()` or be represented by typed AST nodes.

| Factory | Runtime name / arguments |
| --- | --- |
| `sample` | `s(miniPattern)` |
| `sound`, `note` | Same runtime names; one Mini-Notation pattern |
| `n` | One number or Mini-Notation pattern |
| `stack`, `layer` | `stack(firstPattern, ...morePatterns)` |
| `sequence`, `cat` | `seq(...)`, `cat(...)`; at least one child pattern |
| `silence` | The `silence` value, with no arguments |

A numeric pattern is a number, a validated Mini-Notation string, or a typed
Mini-Notation AST. These modifier groups are currently supported:

| Arguments | Modifier names accepted by `fn` |
| --- | --- |
| One Mini-Notation pattern | `instrument` (sets the sound on an existing note pattern) |
| One fixed number | `cpm` (absolute cycles per minute; BPM / 4 for a 4/4 bar per cycle) |
| One numeric pattern | `attack`, `decay`, `sustain`, `release`, `pitchEnvelope`, `pitchDecay`, `postGain` |
| One numeric pattern | `gain`, `velocity`, `pan`, `orbit`, `lowPass`, `highPass`, `room`, `size`, `fast`, `slow`, `clip`, `early`, `late`, `swing` |
| Two numeric patterns | `compress`, `swingBy` |
| None | `rev`, `degrade`, `undegrade` |
| Cycle count and callback | `every`, `firstOf`, `lastOf` |
| Callback | `sometimes`, `often`, `rarely` |
| Numeric pattern and callback | `sometimesBy`, `inside`, `outside`, `off` |
| Mini-Notation condition and callback | `when` |

`lowPass` maps to `lpf`; `highPass` maps to `hpf`. Callbacks are serializable
objects, built with `patternCallback(...modifiers)`, rather than JavaScript
functions. `FunctionArguments<'compress'>` and `FunctionResult<'lowPass'>`
provide the corresponding public types.

`instrument` maps to `.s(...)`, `pitchEnvelope` to `.penv(...)`, `pitchDecay`
to `.pdecay(...)`, and `postGain` to `.postgain(...)`. Envelope times are in
seconds; pitch-envelope depth is in semitones. `sustain` is a level, and
`postGain` adjusts output while retaining each part's `gain`. `fn('sound', ...)`
is a factory; `fn('instrument', ...)` is the modifier used inside `chain(...)`.

```ts
const bass = chain(
  fn('note', mini('<c2 a1 f2 g2>')),
  fn('instrument', mini('sine')),
  fn('decay', 0.1), fn('sustain', 0.3), fn('release', 0.04),
  fn('gain', 0.4), fn('cpm', 30),
)
// In a React user-gesture handler: await play(bass)
```

## Composition and Mini-Notation

`pattern(root, modifiers?)` constructs an expression. `chain(expression,
...modifiers)` appends modifiers without changing the original expression.
`toStrudelCode()` serializes an expression; raw code strings pass through unchanged.

```ts
import { fast, fn, sample, sequence, toStrudelCode } from 'react-strudel-kit'

const rhythm = fast(sequence(sample('bd'), sample('sd')), 2)
toStrudelCode(fn('sample', rhythm))
// s("[bd sd]*2")
```

This example constructs sample code; a sample bank must be loaded before those
sample names can produce audio. The playground's examples instead use the
[built-in synth waveforms](https://strudel.cc/learn/synths/).

Main-entrypoint `fast`, `slow`, `degrade`, `sample`, `stack`, and `sequence` are
**Mini-Notation AST helpers**. Use `fn('fast', 2)` and other registry calls for
Strudel pattern modifiers/factories. `fn('sample', ...)` and `sample('bd')`
therefore create different kinds of values.

AST serialization preserves nested sequence steps, parallel/choice groups,
operator scope, and polymeter lane lengths. `raw(...)` is an opaque escape hatch:
root fragments remain verbatim; nested fragments are enclosed in brackets.
Use typed `sequence(...)` nodes to expose individual steps in a polymeter lane.
`mini()` checks grammar; it does not prove that tokens are existing samples or
valid values for a particular musical control.

See the official [Mini-Notation reference](https://strudel.cc/learn/mini-notation/)
for notation beyond this toolkit's typed subset.

## Compatibility

| Component | Current setup |
| --- | --- |
| React | Peer requirement `>=18`; tarball consumers checked on React/React DOM 18.3.1 and 19.3.0 |
| `@strudel/web` | Pinned to `1.3.0`; adapter targets its returned transport/state APIs |
| `@strudel/mini` | Pinned to `1.2.6` |
| TypeScript | 6.0.3 checked in strict mode with `bundler` and `NodeNext` resolution |
| Node.js | Repository checks use Node 24.15+. Browser playback requires a client component. |
| Browser | Web Audio in a browser/client component; use localhost or HTTPS |

### Browser coverage for the 0.2 preview

| Environment | Playback evidence |
| --- | --- |
| Chromium and Firefox on Windows | Automated checks covered Play, Update, volume, Stop, interruption and a new Play gesture. |
| WebKit on Linux (WPE and GTK) | The same checks passed with a fixed stereo output reporting zero maximum channels. |
| WebKit automation on Windows | The tested build did not expose Web Audio. Playback could not be checked. |
| iPad | Basic playback was confirmed on earlier previews. Screen lock, audio routing and recovery have no separate results on RC.2. |
| Safari on macOS, iPhone and Android browsers | No device-specific playback verification. |

Check your target device before relying on lock-screen or headphone behavior.
Background playback and automatic recovery are outside the playback contract.

## Troubleshooting

- **Nothing plays:** click Play directly or use the keyboard shortcut, check
  browser/site audio permissions, output volume, and the selected output device.
  Try the built-in Melody example to avoid sample-loading dependencies.
- **Mixer controls:** changes apply live after Play. Mute, solo, zero part levels
  or zero master volume can intentionally silence a mix. Reset mix restores it.
- **Code editor changed but sound unchanged:** press Play again. Editing does not live-evaluate.
- **Sample names produce no sound:** check that the ID matches the one in your
  [prepared catalog](#prepare-a-sample-and-handle-interruptions). No external
  sample banks load by default.
- **Session only:** storage was blocked or a write failed. Editing and playback
  still work; copy your code before closing the page.
- **Package changes do not appear:** run `npm run build:package` during dev/watch.
  The playground imports the built package, not duplicate app implementations.
- **Editor cannot find Strudel declarations:** package tests should belong to
  `packages/react-strudel-kit/tsconfig.json`. Build uses `tsconfig.build.json`.
  Restart the TypeScript server if it cached the previous configuration.

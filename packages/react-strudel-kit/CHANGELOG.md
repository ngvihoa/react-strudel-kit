# Changelog

## 0.2.0

Existing imports and Play, Update and Stop handlers still work when upgrading
from 0.1.1. See the [upgrade guide](README.md#upgrading-from-011) for examples.

- Control master volume with optional ramps, read the audio clock and state,
  and track interruptions. After an interruption, press Play to resume.
- Stop silences held notes and effect tails on the default output. You can
  start a new pattern even if the previous one is still preparing.
- Prepare samples without starting playback. Concurrent loads share limits
  of 64 MiB of encoded data and 128 MiB of decoded audio.
- Reuse audio worklets across Play gestures and preserve the output channel
  count on WebKit devices that report a maximum of zero channels.

## 0.2.0-rc.2

- Preserve the existing output channels on WebKit destinations that report
  a maximum channel count of zero, allowing playback to start.

## 0.2.0-rc.1

- Reuse audio setup for each context so repeated Play gestures do not keep
  registering the same audio worklets.
- Count incoming sample data against the shared 64 MiB encoded limit.
  A stream can now be rejected before its download finishes.

## 0.2.0-rc.0

- Add output master volume with replaceable linear ramps, actual audio state,
  an interruption counter and a pull audio clock to the React hook.
- Retire the previous Superdough output on Stop/replacement so held voices and
  effect tails do not reappear on a later Play. Custom external outputs are excluded.
- Stop pending or running playback on observed context interruption; keep
  volume preferences and require a fresh Play request to recover.
- Add bounded HTTP(S) sample preparation through fetch/decode/registration,
  with deduplication, retry and caller-wait cancellation, without autoplay.
  Two samples can be prepared concurrently, with catalog limits of 64 MiB
  encoded and 128 MiB decoded. Oversized responses stop while streaming.
- Allow a new Play after Stop even when an earlier pattern is still preparing.

## 0.1.1

- Simplify installation, usage and compatibility guidance in the README.
  Runtime code and public APIs are unchanged.

## 0.1.0

Initial release:

- Typed pattern factories and modifiers through the supported function registry.
- Mini-Notation AST builders, parser validation and Strudel serialization.
- Separate React entrypoint with shared playback state, play/update/stop,
  normalized errors, pending-play cancellation and final-consumer cleanup.
- Lazy runtime loading with browser audio unlocked from the Play gesture.
- ESM and strict TypeScript declarations for bundler and NodeNext resolution;
  declaration maps and production source included.
- Support React 18 and 19.

The React hook requires a browser/client component and user activation for audio.
No CommonJS build or sample banks are included. The function registry covers a
documented subset of Strudel; raw code is not statically validated.

License: AGPL-3.0-or-later. Runtime dependencies are pinned to
`@strudel/web@1.3.0` and `@strudel/mini@1.2.6`.

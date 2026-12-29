# Changelog

## 0.2.0-rc.2

- Preserve the existing output channels on WebKit destinations that report
  a maximum channel count of zero, allowing playback to start.

## 0.2.0-rc.1

- Reuse audio setup for each context so repeated Play gestures do not keep
  registering the same audio worklets.
- Count incoming sample data against the shared 64 MiB encoded limit.
  A stream can now be rejected before its download finishes.

## 0.2.0-rc.0

Upgrading from 0.1.1: existing Play, Update and Stop calls still work.
If your app restores playback after an audio interruption, wait for a new
user gesture. Use the output volume for live level changes and keep per-track
gain in the pattern. Avoid applying the same master level twice.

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

- Simplify the npm README around installation and usage. Move local release
  testing instructions to the repository's release guide and keep compatibility
  requirements concise. Runtime code and public APIs are unchanged.

## 0.1.0

Initial release:

- Typed pattern factories and modifiers through the supported function registry.
- Mini-Notation AST builders, parser validation and Strudel serialization.
- Separate React entrypoint with shared playback state, play/update/stop,
  normalized errors, pending-play cancellation and final-consumer cleanup.
- Lazy runtime loading with browser audio unlocked from the Play gesture.
- ESM and strict TypeScript declarations for bundler and NodeNext resolution;
  declaration maps and production source included.
- Isolated tarball consumers verified with React/React DOM 18.3.1 and 19.3.0.

The React hook requires a browser/client component and user activation for audio.
No CommonJS build or sample banks are included. The function registry covers a
documented subset of Strudel; raw code is not statically validated.

License: AGPL-3.0-or-later. Runtime dependencies are pinned to
`@strudel/web@1.3.0` and `@strudel/mini@1.2.6`.

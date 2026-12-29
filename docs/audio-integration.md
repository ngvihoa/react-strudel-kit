# Audio output and state integration

See the [0.2.0 release report](workflow/rsk-020/qa-0.2.0.md) for current verification
and the [upgrade guide](usage.md#upgrade-from-011) for application changes.

## Prototype history

Validated on 2026-11-05 for `react-strudel-kit@0.2.0-m0.1` with Node 26.13.0.
This is a local prerelease integration prototype, not an npm publication or a
claim of broad device support. Consumer-facing semantics live in [usage](usage.md).

As of 2026-11-17, the prototype is on `main` at `e70654b` and its
[hosted CI](https://github.com/ngvihoa/react-strudel-kit/actions/runs/44072809487)
has passed, including packed consumers and 58 site browser tests. npm still has
`latest: 0.1.1`; no 0.2 prerelease has been published. The verification section
below records the original local run. Follow the [0.2.0 plan and progress](release-0.2.0.md)
for remaining validation, proposed prerelease distribution and stable release gates.

## Implementation boundary

The package owns output/state observation. Consumers use only
`react-strudel-kit/react`; they do not import Strudel internals or patch installed
files. The adapter uses exports of the pinned `@strudel/web@1.3.0` runtime:
`getSuperdoughAudioController`, `setSuperdoughAudioController`, `loadBuffer` and
`samples`. A runtime upgrade must rerun the packaged-consumer contract tests.

Some WebKit destinations report a positive current channel count and a zero
maximum. Even assigning the current value throws. During synchronous controller
construction only, the adapter shadows the destination's channelCount accessor
to ignore Superdough's zero write. It restores the original property in a
finally block. The native output, prototype and maxChannelCount are unchanged.
Remove this workaround when the pinned runtime skips that assignment.

Each start creates a new Superdough output generation in the existing realtime
AudioContext. Stop stops scheduling, permanently mutes the old generation and
disconnects its destination edge. Already-created voices may finish inaudibly;
this is output retirement, not a guarantee that every native source is stopped.
Later volume changes cannot reopen that retired output. The implementation uses
sequential cut, not automatic fade or crossfade. Click quality remains a listening
gate. Custom output functions/alternative audio backends are outside this contract.

Master volume defaults to 1, accepts finite 0..1, and ramps over 0..2000 ms
(default 50 ms). Setting it before initialization stores a preference without
creating/resuming a context. Replacement ramps begin at the interpolated value.
The preference survives Stop, source replacement and interruption.

Native context state drives the subscription. A monotonic interruption counter
records observed exits from running even if React batches suspend/resume renders.
The shared transport invalidates pending preparation and stops on interruption;
only a new Play gesture starts again. `getAudioClock()` reads context seconds on
demand without a render ticker. A closed context requires page reload; it is not
recreated automatically. Very short native state changes that the platform never
reports cannot be inferred from scheduler state.

`prepareAssets` validates a bounded immutable HTTP(S) catalog (64 IDs per page,
16 MiB encoded body per asset), fetches, decodes, then registers samples. Two
slots across batches share a 64 MiB encoded budget with retained blobs.
Reserve the declared size before reading, extend it on each chunk as needed,
and return unused space at EOF. PCM is limited to 128 MiB (frames × channels × 4 bytes). These are
logical sizes, excluding transient browser copies and decoder peak memory.
The pinned runtime caches the result of its decoder permanently. The adapter
checks PCM and registers inside the decoder callback before returning a buffer.
Failure releases both reservations and revokes the blob URL. Successful
blob URLs remain for that page-lifetime catalog; failures are retryable. Aborting
cancels the caller's wait, while shared preparation can finish. Preparation can
construct a context but does not explicitly resume it or schedule output. Context
construction after browser activation may itself yield a running context. This is
not raw-code dependency discovery, general worklet readiness, or a license check.

## Verification

| Check | Result |
| --- | --- |
| `npm run typecheck` | Passed |
| `npm test -- --run` | 203 tests, 23 files passed |
| `npm run lint` | Passed |
| `npm run test:e2e` | Production build and 58 Chromium tests passed |
| `npm run test:package` | Isolated tarball consumers passed on React 18.3.1 and 19.3.0 |

The isolated consumers check strict bundler/NodeNext declarations, README examples,
production browser playback and the real output graph. New cases cover a 16-second
held tone with release/reverb, mute/restore without reevaluation (300 ms budget),
Stop → silence → high tone without revived low voice (40–160 Hz band below -75 dB),
one realtime context and one active output edge, rapid intents, native
suspend/resume/close, no automatic restart, and fresh gesture recovery.

Generated PCM WAV fixtures have no third-party audio dependency. Cold/warm sample
preparation checks fetch/decode/register deduplication, audible sampled output,
caller cancellation, network failure, HTTP 404 and invalid-audio retry. Offline
contexts used to generate reverb impulses are distinguished from realtime outputs.
The probe observes actual destination edges rather than stale disconnected analyser
frames. Production website tests retain all existing learning-site behavior.

These tests do not certify no-click transitions, true peak, loudness, 60-minute
resource stability, OS sleep/lock, actual audio device removal, Safari/Firefox or
mobile background playback. Those remain separate release gates. The existing
large runtime bundle warning is unchanged.

## Reproducible handoff

Commit the package/source/docs first, then run `npm run test:package` from the
clean checkout. It writes a tarball and `artifacts/package-validation.json` with
source commit, dirty flag, integrity, toolchain and consumer matrix. Both are build
artifacts. The consumer application vendors that exact tarball and records its
provenance; there is no workspace alias, `node_modules` patch or npm publication.
Inspect `npm pack` contents: tests, mocks, scripts, fixture apps and internal docs
must remain excluded. The current artifact contains 54 files.

# Alpha 1 client test comparison

[Español](RESULTADOS.md) · [Playback fixes](../mixfin/EXPERIMENTAL-PLAYBACK.md) · [Current checks](../../LUNA.md)

The three runs used the same cloud environment, Node 24.22.3 and the Litefin dependency lockfile. The diagnostic command was `node --test --test-timeout=5000 --test-force-exit tests/*.test.js`. Timeouts count as cancellations.

| Revision | Total | Passed | Failed | Cancelled |
| --- | ---: | ---: | ---: | ---: |
| Litefin 4393e0c7 | 1574 | 1540 | 18 | 16 |
| Mixfin 85e03a76 | 1578 | 1544 | 18 | 16 |
| Mixfin 46eafdd9 | 1582 | 1548 | 18 | 16 |

All 34 locations matched across runs. The eight extra Mixfin tests passed. Using the same five-second timeout makes these runs comparable. It cannot establish the cause of each failure or predict hardware behavior.

At 46eafdd9 all 153 focused tests and 261 integrated interface checks passed. See the [seven-phase report](../mixfin/README.md).

## Shared locations by file and line

Node reports some file-level failures at line 1. The original follow-up areas were session handling, seeking, video windows and timers on webOS. See the playback report above for the investigation and later results.

- `tests/AspectRatioMenu.test.js:184:1`
- `tests/AspectRatioMenu.test.js:330:1`
- `tests/AspectRatioMenu.test.js:453:1`
- `tests/DirectPlaySeekVerification.test.js:1:1`
- `tests/HtmlVideoPlayerLifecycle.test.js:110:1`
- `tests/HtmlVideoPlayerLifecycle.test.js:135:1`
- `tests/HtmlVideoPlayerLifecycle.test.js:149:1`
- `tests/HtmlVideoPlayerReviewFixes.test.js:200:1`
- `tests/PlayerPageQueueFollowupsStartAfterStop.test.js:143:1`
- `tests/PluginManagerDeferredDependency.test.js:128:1`
- `tests/PluginManagerDeferredDependency.test.js:60:1`
- `tests/PluginManagerDeferredDependency.test.js:83:1`
- `tests/TizenAVPlayerAudioTrackSeek.test.js:115:1`
- `tests/TizenAVPlayerAudioTrackSeek.test.js:52:1`
- `tests/TizenAVPlayerStateSerialization.test.js:1:1`
- `tests/TizenEarlySeekStateGuard.test.js:1:1`
- `tests/WebOSPlayerFollowups.test.js:256:1`
- `tests/WebOSPlayerFollowups.test.js:276:1`
- `tests/WebOSPlayerFollowups.test.js:325:1`
- `tests/WebOSPlayerFollowups.test.js:392:1`
- `tests/WebOSPlayerFollowups.test.js:457:1`
- `tests/WebOSPlayerFollowups.test.js:482:1`
- `tests/WebOSPlayerFollowups.test.js:522:1`
- `tests/WebOSPlayerFollowups.test.js:568:1`
- `tests/WebOSPlayerFollowups.test.js:589:1`
- `tests/WebOSPlayerFollowups.test.js:624:1`
- `tests/WebOSPlayerSessionLifecycle.test.js:165:1`
- `tests/WebOSPlayerSessionLifecycle.test.js:200:1`
- `tests/WebOSPlayerSessionLifecycle.test.js:267:1`
- `tests/XRayPlugin.test.js:249:1`
- `tests/XRayPlugin.test.js:269:1`
- `tests/XRayPlugin.test.js:304:1`
- `tests/XRayPlugin.test.js:317:1`
- `tests/XRayPlugin.test.js:348:1`

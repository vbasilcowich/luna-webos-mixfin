# Experimental playback on webOS

[Español](REPRODUCCION-EXPERIMENTAL.es.md) · [Original comparison](../luna/RESULTS.md) · [TrueHD negotiation](TRUEHD-WEBOS.md) · [LG test guide](LG-TESTING.md)

## The 18 failures and 16 cancellations

The [baseline](https://github.com/vbasilcowich/luna-webos-mixfin/commit/89e9730925fc69720b16f523b3b246967c80e783) and the original Litefin comparison shared the same failing locations. These were client tests. The interface checks ran separately.

| Original result | Cause and correction |
| --- | --- |
| 15 cancellations in webOS and HTML5 | A stopped test clock prevented both frame release and its 32 ms timer. Advancing the simulated clock allowed the stop assertions to finish. |
| 1 cancellation on two restarts | The test expected the third session to start before the first stop completed. It now verifies the pending stop and that only the third session announces playback. |
| 2 interrupted-load failures | Node observed an unhandled rejection before the test attached its handler. The test now observes the expected rejection before stopping. |
| 8 mock failures | The focus manager needed document event methods. Completing the mocks let three files load and the Tizen seek checks register without changing the Samsung player. |
| 8 plugin failures | X-Ray detection was missing. The client again checks the authenticated `/XRay/Info` endpoint for regular users and plugin name and state for administrators, with bounded retries. |

## Overlapping sessions

During a webOS or HTML5 stop, releasing a video surface can yield for a frame. A later playback request could start in that gap. The old stop could then clear the new media source, discard the new audio element or publish a stale stop notification.

The fix releases the old state before yielding, retains the 32 ms frame limit and checks whether another request superseded the stop before notifying the server. Seven regression cases failed before the change and passed afterwards. They cover video-to-video replacement, transitions between video and normalized audio, and slow underlying stops. The later [audio policy changes](TRUEHD-WEBOS.md) are separate.

## Reproduce the checks

Use the [build and test environment](../../LUNA.md). The focused command uses Bash brace expansion.

```bash
node --test --test-timeout=5000 tests/{AspectRatioMenu,DirectPlaySeekVerification,HtmlVideoPlayerLifecycle,HtmlVideoPlayerReviewFixes,PlayerPageQueueFollowupsStartAfterStop,PlayerPlayRequestToken,PluginManagerDeferredDependency,TizenAVPlayerAudioTrackSeek,TizenAVPlayerStateSerialization,TizenEarlySeekStateGuard,WebOSPlayerFollowups,WebOSPlayerSessionLifecycle,XRayPlugin}.test.js
npm test
node scripts/mixfin-details-check.mjs
```

| Historical revision | Result |
| --- | --- |
| main, 0047c4b1 | 1,548 of 1,582 passed with a five-second diagnostic timeout |
| experimental, 3eb00926 | 1,609 of 1,609 passed with the same timeout and again with normal npm test settings |
| Focused and interface checks | 136 focused tests and 261 interface checks passed on experimental |

Both early test IPKs used version 2.13.0. Their SHA-256 hashes were `d64e37efca6c8e19adc47a90c0905d4104bb5895f1f22f536929ce9e5402597a` for 0047c4b1 and `a3e97f831390cbeebc553209723d83e37e64fa424830e902eea3d4d3592982a8` for 3eb00926. Use the [current release](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.8-alpha.5) for Alpha 5 testing.

## Details and playback

Both branches hide movie chapters on the details page. Episodes retain chapter navigation when enabled. The player still receives the original markers. Checks included the same two markers on a movie and an episode, series, audiobooks, visibility preferences and ten layout previews.

![Movie details before and after the change, episode and series](Fichas-capitulos.jpg)

Chromium played a synthetic H.264/AAC MP4 for more than a second. Selecting audio index 2 labeled DTS-HD and SRT index 3 led to the expected MKV request. The fixture contains no DTS-HD audio. Real track switching, long sessions, remote input and receiver output need separate [hardware evidence](BETA.md).

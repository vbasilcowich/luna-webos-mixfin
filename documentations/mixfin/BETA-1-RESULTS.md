# Mixfin 2.13.9 · Beta 1 preparation

[Español](BETA-1-RESULTS.es.md) · [LG checklist](BETA.md) · [Test commands](../../LUNA.md#beta-1-regression-checks) · [Source used for the IPK](https://github.com/vbasilcowich/luna-webos-mixfin/tree/26ffa5b960ddd663926e7ddd7ed65ec197b1649f)

**Ready for an in-place test on a physical LG.** Alpha 5 remains the public release. The CX owner's report of a working splash, loading in under 10 seconds and synchronized Dolby Vision and Atmos playback applies to 2.13.8. The 2.13.9 results below come from the cloud. No TV, soundbar or household server was accessed.

| Test artifact | Value |
| --- | --- |
| File | `Mixfin-2.13.9-experimental-webOS5.ipk` · 16,342,396 bytes |
| Application | `io.github.vbasilcowich.luna` · Normal · `interface/index.html` |
| Source | `26ffa5b960ddd663926e7ddd7ed65ec197b1649f` on `experimental/webos-playback` |
| SHA-256 | `cebeaab4a53e07d9e4c1ed44e5fcbfd192dc5bb437e49c1862c7818ac0b141a3` |

The checksum identifies the specific test file. Subsequent commits add checks and documentation. A new build may have a different checksum. Use the same installer to update in place. Cancel if it proposes deleting data.

## Remote and startup

With an empty Continue Watching row and the latest titles delayed by 1.2 seconds, a single Down press in Alpha 5 had no visible effect by 11,042 ms. The old polling test needed nine presses in one run. The [Home change](../../integration/moonfin/homeDown.js) retains one pending move for up to 2.5 seconds while rows arrive. A different key, pointer action, loss of focus, reload or leaving Home cancels it. It cannot move a different selection or pass a blocking overlay.

Each run used a fresh Chromium process, a simulated webOS profile, a saved device ID and a server without the optional games plugin. Times in milliseconds run from document navigation through the first visibly changed focus. They exclude the TV launcher and browser startup. Each timed run used **one** Down press and checked the return with Up. All 12 were under 10,000 ms.

| Scenario | Home visible | Focus moved |
| --- | ---: | ---: |
| Canvas, saved settings, DB8 150 ms, server 60 ms | 1,565 / 1,543 / 1,579 | 1,619 / 1,603 / 1,621 |
| WebGL, same delays | 2,257 | 2,414 |
| Canvas, DB8 1,150 ms, settings migration / already migrated | 7,709 / 7,520 | 7,781 / 7,553 |
| Canvas, serialized DB8 requests at 250 ms | 5,923 | 5,960 |
| Canvas, DB8 250 ms, server 1,000 ms, CPU throttled 4× | 5,420 | 7,431 |
| Canvas, DB8 silent / probe only | 3,866 / 2,285 | 4,033 / 2,469 |
| Late first row, local storage, Canvas / WebGL | 955 / 1,347 | 2,106 / 2,255 |

Two more runs confirmed that Down followed by Up keeps navigation focus on both renderers. In two older benchmark runs, the script sent Down twice while waiting for the frame and expected a single Up to return. Those return checks timed out. Both DB8 fallback scenarios passed with one Down and one Up, then with two distinct Down presses and two Up presses. The benchmark now polls without sending additional keys by default.

Both renderers also passed a keys-only round trip. Down, Right and OK opened the second title. OK started a real AAC clip, Back twice returned to Home, and OK reopened the same title. A long press on Play followed by Down and OK requested conversion at 2 Mbit/s and disabled copying both streams. The remote was simulated.

## First use with a slow profile

One setup tour went straight to Home. A repeat passed. Delaying the server's settings response by 4.4 seconds exposed a reproducible problem. The app deliberately lets a user reach Home after a three-second profile wait. Meanwhile, migrating local settings wrote every layout default to storage. Subsequent launches treated those defaults as answers and skipped the wizard indefinitely.

The [settings change](../../integration/setup-defaults.patch) keeps implicit layout choices in memory until they are explicitly set. It preserves keys that were already stored. The regression test failed before the change. It now verifies three launches with a saved sidebar and theme. The first opens Home, the next offers the remaining questions and the third respects Skip. This cannot identify old defaults that were already saved as choices. A user who missed setup can rerun it from Settings without clearing the account.

## Playback on Jellyfin 10.11.6

An isolated Jellyfin container served synthetic media to the extracted IPK through a local HTTP bridge. No external network or real accounts were needed. The test used Chromium with Canvas, a webOS user agent and a temporary session. It opened Home and invoked the player route with explicit track indices. WebSocket traffic was stubbed. In all 13 runs the video clock advanced, no page or media error was recorded and Back returned to Home. These were short checks of negotiation, HTTP responses and session reporting.

| Input and action | Observed method and server behavior |
| --- | --- |
| H.264/AAC MP4, normal playback and a separate resume from 12 s | Direct Play twice. Pause held at 2.4 s, a seek to 20 s reached 22.4 s and the resumed run reached 13.5 s. |
| Same MP4, forced conversion with AAC selected | Transcode. Video and audio copy disabled. FFmpeg used `libx264` and `libfdk_aac`. |
| Same MP4, limit 400,000 bit/s | Transcode. Video converted, audio copied. |
| H.264 MKV, explicit remux with AAC | Direct Stream. FFmpeg copied both streams. |
| Same MKV, alternate AC-3 track | Direct Stream. Video copied, audio converted to AAC. |
| Same MKV, AAC and external Spanish SRT | Direct Play. The server selected subtitle index 0 and returned WebVTT over HTTP 200. |
| Four 5.1 MKVs with AC-3, E-AC-3, DTS core or TrueHD, automatic settings | Direct Stream in this browser profile. Video copied and audio converted to AAC in all four runs. |
| DTS core and TrueHD with each corresponding manual option enabled in disposable browser storage | Direct Play of the original MKV in both cases. No change to capability defaults. |

Two defects surfaced in the forced conversion run. [Track negotiation](https://github.com/vbasilcowich/luna-webos-mixfin/commit/95f01028) could override the requested conversion with remux, so FFmpeg copied both streams. Once corrected, [method detection](https://github.com/vbasilcowich/luna-webos-mixfin/commit/73e0f09f) still inferred copying when input and output codec names matched. Mixfin now honors disabled copy flags in the HLS URL when authoritative session information is unavailable. The final session showed `Transcode` and both direct flags were false. A separate package test checks that forcing conversion for one title does not persist.

To repeat the server comparison, use a disposable library with H.264 test patterns and test tones. Use a 65-second MP4 at 640×360, 24 fps with stereo AAC, a two-track MKV with a sidecar SRT, and 18-second 5.1 samples without object metadata. Pick the tracks in the table. Match each active session to its own FFmpeg record and check the video and audio encoders separately. Keep tokens, URLs and logs private.

**Hardware limits.** A moving browser video and a successful subtitle request do not establish audible audio, rendered subtitles, HDR or eARC output. These samples contained no Atmos metadata, Dolby Vision or DTS-HD extension. The soundbar's Atmos label alone cannot distinguish TrueHD from DD+. Long playback, real standby, remote input and session persistence on LG remain on the [checklist](BETA.md).

## Regression checks and remaining cautions

- **1,663 client tests passed** with zero failures, cancellations or skips. **261 interface checks passed**. Two timing-sensitive tests now control the clock. The affected 11 tests passed ten consecutive runs. Source lint passed.
- All 23 final package test runs passed, including repeated conversion checks, setup, navigation, account recovery, renderer failures and track selection. Prettier still reports the same pre-existing formatting differences in the interface build script as in the Alpha 5 checkout.
- The interface inventory retained 37/37 non-player routes, 210/210 appearance settings and 277/281 non-player settings. Two platform controls and two upstream promotion links remain deliberately excluded. Counts describe source coverage.
- Simulated updates from 2.13.8 on Canvas and WebGL and 2.13.3 on WebGL retained the session, theme, navigation, language and manual audio choices over two launches. With WebGL disabled the old Alpha 4 could not reach its expected Home screen before the update. That starting condition remains unverified.
- PIN enforcement after a 2.4-second delay, 401 rejection, an unreachable server and recovery on relaunch passed. Check a fresh test profile separately on LG.
- Two webOS audio warnings were added to 25 catalogs. All 27 target catalogs match the 1,893 source keys. Matching keys do not guarantee translation quality.
- The extracted package passed checks for the manifest, splash, four preloads, local artwork, notices, 29 locale files, 68 interface resource files, 133 ES5 scripts and 59 ES2018 scripts.
- `npm audit --omit=dev` reported 11 entries under the development CLI's shrinkwrapped dependency tree, including one critical rating. All flagged paths are marked extraneous under `@webos-tools/cli` 3.2.2. A lockfile-only audit fix in a disposable copy made no changes. The IPK contains no `node_modules` tree. Review the build tooling separately when updating the CLI.
- The interface audit flags [PDF.js 2.6.347](https://github.com/advisories/GHSA-wgrm-67xf-hhpq). The legacy reader already sets `isEvalSupported: false`. The [package check](../../scripts/mixfin-package-check.mjs) verifies this mitigation in the emitted reader. The dependency advisory remains open. Use trusted books and review a supported replacement for the webOS 5 runtime before expanding PDF use.

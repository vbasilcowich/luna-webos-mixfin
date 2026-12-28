# What would make Mixfin ready for Beta 1?

[Español](BETA.es.md) · [Alpha 5](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.8-alpha.5) · [LG test steps](LG-TESTING.md) · [Roadmap](../../PROYECTO.md)

**We recommend keeping 2.13.8 in alpha while the core flows are checked on hardware.** A beta should let another LG owner install, sign in, browse, play a title and come back the next day without resetting the app. These are proposed acceptance criteria. Record the build and results before checking a box.

## Evidence available for Alpha 5

- The [LG CX owner](STARTUP-TIMES.md#lg-cx-result) reported a working launch screen, loading in under ten seconds and Dolby Vision and Atmos playback with no noticeable delay.
- The client suite passed 1,649 tests and the interface suite passed 261 checks. The [browser upgrade](STORAGE.md) retained the test account and preferences. Browser tests cannot measure an LG cold start or identify the signal at a soundbar.
- In the [empty-row test](STARTUP-TIMES.md#first-press), pressing Down before any row was selectable could require a second press. Check the same case on a TV and distinguish a short wait from a permanent focus trap.

## Proposed checks for Beta 1

| Check | Suggested pass condition | Evidence to keep |
| --- | --- | --- |
| [ ] Startup and resume | Three cold launches of the same saved profile each take under 10 seconds from the launcher to a visible D-pad move. Resume works separately. No persistent black screen or alternate login. | Three times, slowest result, resume behavior and row availability |
| [ ] Installation and storage | A fresh installation can sign in. An in-place upgrade keeps the server, valid session, profile, theme and player preferences over two launches. PIN protection still works. | Starting version, installer and results using test accounts |
| [ ] Remote and recovery | Complete Home → library → details → player → Back. Try an empty row, search, settings, a slow or unavailable server and reconnection. Focus remains visible and the app recovers without clearing data. | Key sequence and any loss of focus or position |
| [ ] Playback | Complete a longer session, seek, stop, resume and switch audio and subtitles. Test H.264/AAC and HEVC with AC-3 or DD+. Verify Direct Play, a remux and a transcode in Jellyfin. Check subtitle off, SRT and embedded tracks. | Per-sample method, audio and video output, sync, subtitle behavior and errors |
| [ ] Release quality | Resolve reproducible startup, login, data loss, privacy, navigation and playback blockers. Rerun the suites on the candidate and inspect the packaged files. Publish matching sources, notices, checksum and remaining limitations. | Tested revision, package ID, SHA-256, test report and open issues |

**Recommended coverage.** Repeat the core checks on an independent installation, ideally another webOS 5 LG with a different library. Use a separate test setup for fresh installation. Preserve existing installations and private data.

**Optional formats.** Keep TrueHD, DTS-HD MA, DTS:X and individual Dolby Vision profiles experimental where evidence is incomplete. A safe, documented fallback matters for beta. An Atmos label alone cannot distinguish TrueHD from DD+. Record the exact signal as unknown if the receiver cannot identify it. See [audio diagnostics](TRUEHD-WEBOS.md).

Use the [report template](LG-TESTING.md#7-report-a-result). Include version and reproduction steps. Remove addresses, account identifiers, playback links and credentials.

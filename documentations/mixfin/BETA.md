# Mixfin Beta 1 checklist for LG webOS

[Español](BETA.es.md) · [Alpha 5](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.8-alpha.5) · [LG test steps](LG-TESTING.md) · [Roadmap](../../PROYECTO.md)

**Test build 2.13.9 is ready for hardware checks.** Alpha 5 (2.13.8) is still the public release. The [cloud report and package checksum](BETA-1-RESULTS.md) cover the experimental build. Record the version and actual results before checking a box.

## On the LG CX

1. **Preserve the existing installation.** Note the current version, theme, profile and player preferences. For the 2.13.9 test IPK, use the same installer and update `io.github.vbasilcowich.luna` in place. Cancel if prompted to uninstall or erase data. Check About, saved server, session, profile, PIN if enabled, language, layout and player preferences on two launches. Leave webOS, eARC and audio module settings unchanged.
2. **Measure three cold starts.** Fully close only the app between attempts. Time from pressing OK on its icon to the first visible focus move, including the logo. Record each result, then separately try Home and return while playing. Mark a run as a resume if unsure. If rows load slowly, press ↓ once as the featured area becomes active. Expect one move when a row arrives within 2.5 seconds. Repeat with ↓ then ↑ and check that focus stays on navigation. After a longer wait a new press is intentional.
3. **Use only the remote.** Select the second title, play, press Back twice, then OK to reopen it. Repeat through a library, search and settings. Try the pointer, a film without episode rows and a series with episodes. Look for lost focus, jumps or unexpected exits.
4. **Watch for at least 30 minutes.** Use H.264/AAC and a familiar HEVC title with AC-3 or DD+. Pause, seek, change audio and subtitles, stop and resume. Try subtitles off, external SRT, embedded text and ASS or PGS if available. Check the visible language, timing and audio after a seek. Recheck a known Dolby Vision and Atmos scene.
5. **Compare the active Jellyfin session.** Note the selected track and playback method per sample. For an optional conversion check, select AAC explicitly. On the details page, hold OK over Play to open **Advanced Playback** and choose a transcode quality for that title. Look for conversion of both streams, then reopen with a short OK press to check normal playback. Record a remux if available. Avoid changing global codec settings. Copy only the relevant values from the dashboard.
6. **Optional audio checks.** At low volume, compare familiar DD+, DTS core, DTS-HD and TrueHD samples with the existing configuration. Stop on noise, silence or dropouts. Record the soundbar display separately. Direct Play describes server delivery. The transport over eARC remains unknown unless independently identified.

If a test fails, record the exact keys and point of failure before retrying. Keep the installation intact. Use a separate test profile or device for first sign-in, a rejected login, an unreachable server and reconnection. A slow profile may postpone the setup wizard until the next launch. Check that the unanswered steps appear once the server responds and that Skip prevents another prompt. An existing, fully configured profile should go straight to Home. Do not disconnect the household network or invalidate a working session.

`2.13.9 | previous version / installer | retained data | cold starts __ / __ / __ s | resume | remote | title format / selected track / subtitles | Jellyfin method | soundbar | duration / sync | problem and steps`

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

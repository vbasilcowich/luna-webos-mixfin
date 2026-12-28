# Mixfin roadmap

Track progress in the [webOS 5 validation milestone](https://github.com/vbasilcowich/luna-webos-mixfin/milestone/1). Reports in English and Spanish are welcome.

## Preparing Beta 1

The [2.13.9 report](documentations/mixfin/BETA-1-RESULTS.md) covers the experimental IPK, including isolated Jellyfin 10.11.6 playback. Record [hardware results](documentations/mixfin/BETA.md) separately for each build. Beta 1 is pending.

- [x] Handle a single Down press before Home has a selectable row. Test cancellation on Canvas and WebGL.
- [x] Test upgrades from Alpha 4 and 5, PIN enforcement, expired sessions and offline recovery in Chromium.
- [x] Preserve unanswered setup steps after a slow profile response and retain explicit settings.
- [x] Fix forced transcoding with an explicit track and identify conversions that keep the same codec. Verify actual FFmpeg decisions.

## [Alpha 5 for webOS 5](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.8-alpha.5)

Version **2.13.8** comes from `experimental/webos-playback`. Use the [LG install and test guide](documentations/mixfin/LG-TESTING.md) to update in place. The [Beta 1 proposal](documentations/mixfin/BETA.md) separates the LG owner's results from pending hardware checks.

### Startup and playback

- [x] [Single startup interface, remote and preview checks](documentations/mixfin/STARTUP.md).
- [x] [Compare simulated launches and bound optional discovery](documentations/mixfin/STARTUP-TIMES.md).
- [x] [Test startup with HTTP 404 responses from a Jellyfin server without the optional plugin](documentations/mixfin/STARTUP-TIMES.md#jellyfin-without-the-games-plugin).
- [x] [Match the native webOS splash to the animated first frame and verify the transition to Home](documentations/mixfin/SPLASH.md).
- [x] [Compare slow storage with and without a settings migration and verify one Home cache read per load](documentations/mixfin/STARTUP-TIMES.md#slow-storage-in-2138).
- [x] [Test a lost WebGL context before Home and keep manual retry available](documentations/mixfin/STARTUP.md#black-screen-in-2134).
- [x] [LG CX owner reported a working launch screen and a load time under ten seconds](documentations/mixfin/STARTUP-TIMES.md#lg-cx-result).
- [x] [LG CX owner reported Dolby Vision and Dolby Atmos playback with no noticeable delay](documentations/mixfin/TRUEHD-WEBOS.md#alpha-5-on-the-lg-cx).
- [x] [Simulate an in-place update from Alpha 4 and verify preferences over two launches](documentations/mixfin/STORAGE.md).
- [ ] Time repeated cold starts from the launcher to a visible D-pad focus move. Check wake, previews and profile recovery separately.

## Earlier implementation and desktop checks

- [x] Separate webOS application and service IDs, Normal build and launcher icons.
- [x] Mixfin home, video libraries, details and remote navigation.
- [x] Selectable layouts, themes, colors, fonts, cards and navigation.
- [x] Row options, featured bars, setup wizard and live settings previews.
- [x] Search, favorites, profiles, screensaver and renderer budgets.
- [x] [Seven-phase inventory, gallery and validation limits](documentations/mixfin/README.md).
- [x] Mixfin playback paths, track selection, capability negotiation and static stream checks.
- [x] [Mixfin About screens, project links and QR destinations](documentations/mixfin/BRANDING.md).
- [x] [Simulated direct updates from both Alpha 1 packages, Alpha 2 and Alpha 3](documentations/mixfin/STORAGE.md).
- [x] [Source notices](NOTICE.txt), [build instructions and test results](LUNA.md).

## Before Beta 1

- [ ] Verify coexistence, file loading, DB8, memory pressure, lifecycle, player frame access and Magic Remote on LG CX.
- [ ] On LG, verify audible track changes, visible subtitle switching and the active Jellyfin playback method, including a long session.
- [ ] Record DTS core, DTS-HD and receiver output independently. Leave unobserved modes unconfirmed.
- [ ] Check session and preference recovery on a physical LG after an in-place update. Verify player settings separately from the active profile.
- [ ] Recheck source availability, applicable dependency licenses and package contents for the exact release revision.

## Maintainer setup

The owner can run `node scripts/setup-mixfin-project.mjs` with GitHub CLI authenticated for user Projects write access. It creates or reuses the owner's Luna webOS Mixfin project, links this repository and adds the milestone's issues. It leaves project visibility unchanged. The repository milestone works independently of Projects.

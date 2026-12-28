# Building and testing Mixfin

## What runs on the TV

The **Normal** IPK launches `interface/index.html`. Mixfin integrates visual components from Moonfin Smart TV 3.2.0 at [a678aa24](https://github.com/Moonfin-Client/Smart-TV/tree/a678aa24e5939cba70d5d9571fe0dee322d38838), built locally as classic SystemJS scripts for older webOS browsers. The [patch](integration/moonfin.patch) selects the Mixfin video component, replaces playback settings with internal player entry points, changes the client name and storage namespace, limits GPU texture memory on older browsers and removes calls to the Moonfin companion service. The standalone app and discovery service remain `io.github.vbasilcowich.luna` and `io.github.vbasilcowich.luna.service`. Existing Luna CX Test builds use these same IDs. Litefin uses `org.litefin.app`.

The [video component](integration/moonfin/Player.jsx) mounts the packaged player document in a local frame for playback and player settings. The parent keeps the browsing stack. The child uses a single-use function to receive an in-memory session, then owns focus until it closes. [Request mapping](integration/moonfin/request.mjs) handles version, track indices, explicit subtitle-off, ordered queues and resume ticks. The player runs its own intros. Alternate Jellyfin accounts have to match saved server and user information. Neither the route nor the packaged document embeds credentials. The normal signed-in UI still stores its own authentication data on the device. Clear stored profiles before sharing a device. Never publish session data.

The video player, OSD, webOS adapter, codec probes and device profile come from the earlier Mixfin base. Playback options live in the player. The interface's music, previews and reader features use their own components. The project targets Jellyfin video. The presence of menus for other providers and optional services is not a compatibility guarantee. Some server-specific functions need a plugin. Shared playback sessions and the behavior of live streams need real server testing.

Since experimental version 2.13.4 both entry points lead to the same customizable interface. The launcher waits for initialization without a deadline or a red-key shortcut. Only the player and playback settings mount the embedded document. If an essential script fails to load, OK retries the same page. The [startup patch](integration/startup.patch) and [renderer](integration/moonfin/renderer.js) use WebGL when available. If the context is refused, Canvas 2D draws the same scene graph. The 2D path uses the bundled fonts and clips the preview overlay around the corners so the scene stays visible. See the [startup report and device checks](documentations/mixfin/STARTUP.md).

The [webOS splash](documentations/mixfin/SPLASH.md) introduced in 2.13.7 uses the [same vector artwork](scripts/mixfin-splash.mjs) for the native 1080p PNG and the first HTML frame. The HTML animation can run before the external scripts load. The [first-screen hook](integration/moonfin/firstScreen.js) follows the active route, waits for Home readiness or the requested sign-in screen and removes the artwork after a draw. It never waits for a full animation cycle.

## Mixfin interface layer

After the integration patch, [identity.patch](integration/identity.patch) applies the visual changes to the pinned interface. [Three local palettes](integration/moonfin/themes.js) extend the theme registry. A fresh profile uses Mixfin. Existing explicit theme IDs are still valid. The original wizard step order, answers, preview logic, language controls and server storage remain in place. The loading and screensaver IDs are retained so existing preferences resolve to the new artwork. The version shown on the login screen comes from the webOS manifest. The [branding patch](integration/branding.patch) separates source credits from the Mixfin version and project links. The interface and player use [one client identity](src/utils/Mixfin.js) and the webOS package version when talking to Jellyfin. Storage keys and external plugin endpoints remain compatible with existing installations.

Open Settings → About and verify the four QR targets against the project repository, issue tracker, NOTICE.txt and PRIVACY.md. On the Jellyfin dashboard compare the active session before and during playback. Both should show `Mixfin for webOS` and the manifest version. Historical sessions can retain their old names.

[The details patch](integration/details.patch) keeps video chapter rows, tabs and cards on series, seasons and episodes when available and enabled. Movie details omit them even if the server supplies chapter markers. The same filter applies to appearance previews. Spotlight still lists extras under their own title. The player receives the original metadata, and audiobook navigation keeps its chapters.

[Artwork sources and exports](assets/mixfin) ship in the repository. Normal builds use the checked-in WebP and PNG files. To regenerate from the SVG files, maintainers can run `bash scripts/mixfin-artwork.sh` with Inkscape and ImageMagick with WebP support. Keep the SVG sources and [launcher mark](assets/luna.svg) in their relative locations. Keep upstream service names and license notices intact. See [visual checks](documentations/mixfin/BRANDING.md).

## Reproduce the build

Use Linux with Node.js 24, npm, Git, tar and dpkg-deb. Save local IPKs elsewhere because packaging cleans root IPKs and dist. A build does not contact a TV.

```bash
npm ci
npm run build:interface
node --conditions=browser scripts/mixfin-inventory.mjs
node scripts/mixfin-details-check.mjs
npm run package:webos-normal
```

The first interface build fetches the pinned public commit into an ignored Git cache and runs npm ci against Moonfin's lockfile. To use an existing local clone set MIXFIN_SOURCE to its absolute path. The Normal packaging command also builds the interface if needed. Other upstream variant commands still produce their own original build targets. For a clean rebuild use a fresh checkout. The root manifest is a template. Inspect the final manifest in the IPK.

## Reproduce checks

For the published Alpha 5 IPK, use a checkout of [the release revision](https://github.com/vbasilcowich/luna-webos-mixfin/tree/v2.13.8-alpha.5) and extract the [download](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.8-alpha.5/Mixfin-2.13.8-Alpha-5-webOS5.ipk) under its published filename. The commands below use the local build filename. The package check compares notices, including the privacy notice, byte for byte with the checkout. The English-first documentation update came after the tested binary.

```bash
node --test --test-timeout=5000 tests/{MixfinSplash,MixfinStartupReads,MixfinStartup,MixfinBrand,MixfinSession,MixfinNotices,LunaPackage,FocusTrap,HomeInitialFocus,LibraryPosterResumeLocal,WebOSProfileCodecProbes,WebOSForcedDts,WebOSNativeSubtitles,WebOSResumeAudioTrack,WebOSProfileHlsDirectPlay,WebOSScreensaverSuppression,WebOSLaunchTarget,AudioTrackSelector,AudioTrackSwitchRestart,ForceDirectPlayOptions,WebOSPlayerReviewFixesStartupTrackSwitch,AndroidLauncherDeepLink,ProfilesPageBackSecurity,DesktopWebBackNavigation,SmartHubDeepLink}.test.js
ui_dir=$(node --input-type=module -e 'import { prepare } from "./scripts/mixfin-ui.mjs"; console.log(prepare())')
(cd "$ui_dir" && node scripts/checks.mjs)
node scripts/mixfin-persistence-check.mjs "$ui_dir"
node scripts/mixfin-storage-launch-check.mjs "$ui_dir"
node scripts/mixfin-launch-plugin-check.mjs "$ui_dir"
node --conditions=browser scripts/mixfin-first-screen-check.mjs "$ui_dir"
```

Use Chromium with WebGL and FFmpeg with libx264 and AAC. Set CHROMIUM if your executable differs from /usr/bin/chromium. The checks use a synthetic server and library. CAPTURES saves the images. The shell checks allow time for transitions with or without image capture.

```bash
tools_dir="$(mktemp -d)"
npm install --prefix "$tools_dir" playwright@1.62.1
export NODE_PATH="$tools_dir/node_modules"
dpkg-deb -x Mixfin-2.13.9-webOS-Normal.ipk "$tools_dir/package"
export LUNA_ROOT="$tools_dir/package/usr/palm/applications/io.github.vbasilcowich.luna"
cat "$LUNA_ROOT/appinfo.json" "$LUNA_ROOT/SOURCE.txt"
node scripts/mixfin-package-check.mjs
node scripts/luna-smoke.mjs --shell --boot --slow
for flag in --splash --canvas --startup-context --startup-errors --about --discovery --chapters --tracks --aac --setup --identity --tour --gallery; do
    mkdir -p "$tools_dir/$flag"
    CAPTURES="$tools_dir/$flag" node scripts/luna-smoke.mjs --shell "$flag" || exit 1
done
for flag in --splash --discovery --tour --tracks --truehd-direct --aac; do
    node scripts/luna-smoke.mjs --shell --no-webgl "$flag" || exit 1
done
# Standalone player document served by the test harness only.
CAPTURES="$tools_dir" node scripts/luna-smoke.mjs --about
node scripts/luna-smoke.mjs --no-hero
node scripts/luna-smoke.mjs --aac
node scripts/luna-smoke.mjs
```

### Beta 1 regression checks

Use the 2.13.9 package as `LUNA_ROOT` in the commands above. Extract Alpha 5 separately to `$tools_dir/alpha5` for the upgrade check. Both packages run on the same simulated origin with synthetic data. The test only seeds the old version. Use WebGL for an Alpha 4 baseline.

```bash
node --test --test-concurrency=1 tests/*.test.js
npm run lint
node scripts/check-locale.js --all -u
export MIXFIN_PREVIOUS_ROOT="$tools_dir/alpha5/usr/palm/applications/io.github.vbasilcowich.luna"
for renderer in --no-webgl ""; do
    for mode in --access --upgrade --deferred-setup; do
        node scripts/luna-smoke.mjs --shell $renderer "$mode" || exit 1
    done
    node scripts/luna-smoke.mjs --shell $renderer --aac --remote || exit 1
    node scripts/luna-smoke.mjs --shell $renderer --advanced || exit 1
done
node scripts/luna-smoke.mjs --shell --no-webgl --force-transcode
```

- `--remote` goes from Home to the second title, starts the AAC clip and uses webOS Back twice. Enter must reopen the same title.
- `--access` covers the PIN prompt, a rejected session, offline recovery and a subsequent relaunch.
- `--deferred-setup` holds the server profile for 4.4 seconds on a first launch with an explicit theme and sidebar. The second launch must offer the remaining choices. After Skip the third launch must open Home.
- `--force-transcode` checks the PlaybackInfo request and temporary setting. `--advanced` holds OK over Play and selects the 2 Mbit/s option from the actual quality menu. The separate [Jellyfin experiment](documentations/mixfin/BETA-1-RESULTS.md) also inspected the active server session and FFmpeg.

## Timing the first focus move

Use the same extracted package and synthetic Jellyfin profile as above. Launch each sample in a new browser process. The benchmark requires the splash to be gone before counting Home as visible. The timer starts at document navigation and stops when the first Down key has visibly moved focus off the featured area, after two animation frames. Up must restore the original focus. The timer excludes webOS launching the browser. The [startup report](documentations/mixfin/STARTUP-TIMES.md) separates the measured scenarios from the target on LG.

```bash
export MIXFIN_LIMIT_MS=10000 MIXFIN_SERVER_MS=60
MIXFIN_DB=150 node scripts/luna-smoke.mjs --shell --launch-time
for db in local 150 silent probe; do
    MIXFIN_DB="$db" node scripts/luna-smoke.mjs --shell --launch-time --no-webgl || exit 1
done
MIXFIN_DB=120 node scripts/luna-smoke.mjs --shell --launch-time --no-webgl --stall-games
MIXFIN_CPU=4 MIXFIN_DB=250 MIXFIN_SERVER_MS=80 node scripts/luna-smoke.mjs --shell --launch-time --no-webgl
for delay in 500 1000; do
    MIXFIN_CPU=4 MIXFIN_DB=250 MIXFIN_SERVER_MS="$delay" MIXFIN_INDEX_READS=1 \
        node scripts/luna-smoke.mjs --shell --launch-time --no-webgl --no-plugin || exit 1
done
unset MIXFIN_LIMIT_MS MIXFIN_SERVER_MS
```

A numeric MIXFIN_DB delays each simulated database operation in milliseconds. Use local for no bridge, silent for no replies and probe for an unanswered first read. The stall test holds only the optional game-library request open. MIXFIN_CPU selects the Chromium CPU throttling factor. The `--no-plugin` fixture returns HTTP 404 on optional plugin routes. `MIXFIN_INDEX_READS=1` checks that the first focus move needs just one request for the game index. To reproduce an earlier result, point LUNA_ROOT at the extracted 2.13.4 or 2.13.5 app and run the same timing script from this checkout. Omit MIXFIN_LIMIT_MS and MIXFIN_INDEX_READS to record times and counts outside the new targets.

### Cold start with a saved device ID

The standard fixture already has a server, an account and a completed wizard. It lets the app generate a device ID. Add `--saved-device` to seed a synthetic ID and verify that the request for the user profile carries that ID. The benchmark never prints the authorization header. Each command still starts a fresh browser. Run the same commands with `LUNA_ROOT` pointing to each extracted package.

```bash
for run in 1 2 3; do
    MIXFIN_CPU=1 MIXFIN_DB=150 MIXFIN_SERVER_MS=60 \
        node scripts/luna-smoke.mjs --shell --launch-time --no-webgl --no-plugin --saved-device
    MIXFIN_CPU=4 MIXFIN_DB=250 MIXFIN_SERVER_MS=1000 \
        node scripts/luna-smoke.mjs --shell --launch-time --no-webgl --no-plugin --saved-device
done
```

All times are in milliseconds. `home` records the first visible focusable element on Home with the libraries loaded. `afterHome` measures the additional wait for a visible move with Down, including the two animation frames. Use `ready` for the total. `MIXFIN_LIMIT_MS=10000` checks the total in either mode.

### WebGL loss during startup

Run `node scripts/luna-smoke.mjs --shell --startup-context` on the extracted package with WebGL enabled. The [context check](scripts/mixfin-context-check.mjs) holds the synthetic user response, dispatches a relaunch and counts main frame navigations. It then uses `WEBGL_lose_context` on the app canvas. The failure must stay visible after Home data arrives. Only OK should reload the page. See the [black screen investigation](documentations/mixfin/STARTUP.md#black-screen-in-2134).

The single-key `--splash` check releases a nonempty Resume row. Use `--launch-time` with `--slow-latest` to leave Resume empty and add 1,200 ms to each request for the latest titles. The default is one Down press. `--cancel-down` sends Up immediately afterwards and verifies that the late row leaves the navigation selection alone. `--double-down` checks two distinct moves and the two corresponding Up presses. Use `--repeat-down` only to reproduce older timing runs. It sends a new key on each poll, which can move beyond the first row as it arrives.

```bash
for db in local 150; do
    MIXFIN_DB="$db" MIXFIN_SERVER_MS=60 MIXFIN_LIMIT_MS=10000 \
        node scripts/luna-smoke.mjs --shell --launch-time --no-webgl --no-plugin --saved-device --migrated-settings --slow-latest
done
for renderer in --no-webgl ""; do
    MIXFIN_DB=local MIXFIN_SERVER_MS=0 node scripts/luna-smoke.mjs --shell $renderer --launch-time --slow-latest --cancel-down
done
for db in silent probe; do
    MIXFIN_DB="$db" MIXFIN_SERVER_MS=60 node scripts/luna-smoke.mjs --shell --no-webgl --launch-time --no-plugin --saved-device --double-down
done
```

### Slow storage and settings migration

The [2.13.8 comparison](documentations/mixfin/STARTUP-TIMES.md#slow-storage-in-2138) uses the same server and user as above. The default mock settings omit `blurScale`, which triggers migration and a delayed write. Pass `--migrated-settings` to seed the current scale. With `--serial-db` the fake DB8 bridge finishes one request before serving the next one. This models contention without assuming a specific TV schedules its requests this way.

```bash
export MIXFIN_SERVER_MS=60 MIXFIN_CPU=1 MIXFIN_INDEX_READS=1
export MIXFIN_BROWSE_READS=1 MIXFIN_LIMIT_MS=10000
for run in 1 2 3; do
    for delay in 150 1150; do
        MIXFIN_DB="$delay" node scripts/luna-smoke.mjs --shell --launch-time --no-webgl --no-plugin --saved-device
        MIXFIN_DB="$delay" node scripts/luna-smoke.mjs --shell --launch-time --no-webgl --no-plugin --saved-device --migrated-settings
    done
    MIXFIN_DB=250 node scripts/luna-smoke.mjs --shell --launch-time --no-webgl --no-plugin --saved-device --migrated-settings --serial-db
done
unset MIXFIN_SERVER_MS MIXFIN_CPU MIXFIN_INDEX_READS MIXFIN_BROWSE_READS MIXFIN_LIMIT_MS
```

For baseline timings on 2.13.7, omit the two limits `MIXFIN_BROWSE_READS` and `MIXFIN_LIMIT_MS`. The `browseReads` count covers queries for the Home rows before navigation succeeds with the synthetic profile. It excludes media bar reads. A later reload or a change of account has its own cache check.

## Validation scope

The [TrueHD investigation and LG test plan](documentations/mixfin/TRUEHD-WEBOS.md) covers the experimental audio changes. See [settings and profile recovery](documentations/mixfin/STORAGE.md) for update behavior on both branches. The published Alpha 1 predates these changes.

### Beta 1 preparation · 2.13.9

See the [2.13.9 test report](documentations/mixfin/BETA-1-RESULTS.md) for the exact IPK revision, startup samples, upgrade checks and isolated server results. The [LG checklist](documentations/mixfin/BETA.md) tracks the outstanding hardware work.

### Alpha 5 · 2.13.8

The [Alpha 5 release](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.8-alpha.5) distributes the tested [b0783fb0 package](https://github.com/vbasilcowich/luna-webos-mixfin/tree/b0783fb018e54d60bcac5ebcf295ad9e14a77996) unchanged. It contains 16,341,478 bytes. SHA-256 `3a1947f45d2b86b1c184f2e0dd25354558d226280c7b54f94fc04651a6f797ff`. [Installation](documentations/mixfin/LG-TESTING.md) · [Beta 1 proposal](documentations/mixfin/BETA.md)

- The package retained its app and service IDs. The source reference, notices, entry points, four script preloads and packaged assets were checked. Syntax parsing covered 133 scripts at ES5 and 59 at ES2018.
- 1,649 client tests and 261 interface checks passed. The extracted IPK also passed splash, startup context loss and retry, track selection, TrueHD request and H.264/AAC playback checks. Two launches after a simulated direct update from Alpha 4 retained the session and preferences.
- The [LG CX owner](documentations/mixfin/STARTUP-TIMES.md#lg-cx-result) reported a visible loading screen, loading in under ten seconds and Dolby Vision and Dolby Atmos without noticeable delay. The [six cloud timings](documentations/mixfin/STARTUP-TIMES.md#published-ipk) exclude the OS launch. Repeated cold starts and the actual receiver input are still open.

### Earlier packages

The [Alpha 4 prerelease](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.3-alpha.4) uses [revision c636653e](https://github.com/vbasilcowich/luna-webos-mixfin/tree/c636653e35b1b293ee3730d7fd51dcfda7741f05) from `experimental/webos-playback`. The [archived Spanish update guide](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.3-alpha.4) covers both 2.13.0 packages, 2.13.1 and 2.13.2. The distributed IPK is 16,009,260 bytes. Its SHA-256 is `f34a15d945597f8c0ad49919c29bad23eb7b060ad8be156336450653f9f82f02`.

The extracted package has the same application ID, service ID and entry point as Alpha 3. The app vendor now reads Mixfin. The release includes the matching source location, licenses and privacy notice. All 1,632 client tests and 261 interface checks passed. The [storage report](documentations/mixfin/STORAGE.md) separates mock upgrades from hardware validation. The [About report](documentations/mixfin/BRANDING.md) covers QR destinations and the Jellyfin client name. The existing ESLint and translation findings remain open.

See the [experimental webOS report](documentations/mixfin/EXPERIMENTAL-PLAYBACK.md) for the playback fixes, chapter visibility comparison and package checks.

The [seven-phase report](documentations/mixfin/README.md) records the source inventory, outcomes and visual samples. The first Alpha 1 IPK was built from [46eafdd9](https://github.com/vbasilcowich/luna-webos-mixfin/tree/46eafdd9ba41966a49378230ac3ef8eac6698949). Later test and documentation changes do not affect its app code. SHA-256 `0afb87460dcd944858781ee66965b63459f7562b81568442f43b7ca5b8a67a0d`.

The [Alpha 1 launcher update](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.0-alpha.1/Mixfin-2.13.0-webOS5-44096271.ipk) was built from [44096271](https://github.com/vbasilcowich/luna-webos-mixfin/tree/440962713c7481900364f9cc3a0d1bb072096728). It keeps the original package ID and version. The original tag points to the first build. Use the revision in each package’s `SOURCE.txt` for the matching sources. Updated IPK SHA-256 `66773b2e6349e2db9033a6b0ca51a60cb778f4af546e7c9e414d38bc2a59989c`.

The [Mixfin identity report](documentations/mixfin/BRANDING.md) records the later test build from 41a84432, including the mock discovery check, screenshots, package checksum and regression comparison.

Cloud tests used Node.js 24.22.3, Chromium 156 at 1920 × 1080 with a webOS Chrome 68 user agent, software WebGL and Playwright 1.62.1. The managed browser blocked direct file navigation. Playwright served the extracted files at a simulated origin. LG file loading, WebGL allocation, DB8, decoder access from the player frame, Magic Remote behavior, long sessions and real HDMI output remain device checks. TV hardware tests require the owner's approval.

## Physical validation still needed

1. With the device owner's permission, test coexistence, launch, suspend, resume, Magic Remote navigation and exit. Check that the original Litefin app and login remain intact.
2. On a real Jellyfin server, start with H.264/AAC. Check Direct Play, remux or transcode in the dashboard. Record the reason for conversion. Test seeking, resuming, audio switching, subtitles off, external SRT, embedded subtitles, ASS and PGS.
3. For the reference setup (LG OLED55CX6LA, webOS 5, firmware 04.63.25, DTS Restore Plus, Hisense AX5140Q), record HDMI connection, eARC and digital output settings. Compare Auto, DTS enabled and disabled using known legal DTS core and DTS-HD samples. Keep other variables fixed.
4. Record the selected track, server method, audible result, synchronization and receiver indication separately. A generic DTS indicator may reflect core playback. Mark MA and passthrough unknown without independent confirmation. Restore the original app preference after testing.

See [how to report results safely](CONTRIBUTING.md) and [open work](PROYECTO.md).

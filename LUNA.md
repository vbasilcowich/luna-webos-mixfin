# Building and testing Mixfin

## Design

Mixfin uses the Normal webOS build. It targets Chromium 63 syntax for the Chromium 68 generation of webOS 5. The app ID is `io.github.vbasilcowich.luna` and the discovery service is `io.github.vbasilcowich.luna.service`. Litefin uses `org.litefin.app`. Check both IDs before any device trial.

The home shortcuts have their own section in Litefin's FocusManager. Library browsing keeps pagination, filters and the virtual grid. The backdrop request waits 180 ms after selection and uses a 960 px image to limit work during repeated key presses. Details default to the left backdrop layout and respect saved preferences.

Playback uses the Litefin player, track dialogs and webOS capability profile. Player changes concern subtitle font choices and fallbacks. The DTS override allows Jellyfin to consider DTS and related HD variants for MKV. Auto relies on the existing device checks. On webOS 5 an inconclusive probe can leave DTS unavailable. The app keeps remux and transcode fallbacks.

## Reproduce the desktop checks

Use a fresh checkout, Node.js 24, npm and Bash. Save any local packages elsewhere before packaging. The build cleans the output directory and root IPKs. The commands below do not connect to a TV.

```bash
npm ci
npm run package:webos-normal
node --test --test-timeout=5000 tests/{MixfinNotices,LunaPackage,FocusTrap,HomeInitialFocus,LibraryPosterResumeLocal,WebOSProfileCodecProbes,WebOSForcedDts,WebOSNativeSubtitles,WebOSResumeAudioTrack,WebOSProfileHlsDirectPlay,WebOSScreensaverSuppression,WebOSLaunchTarget,AudioTrackSelector,AudioTrackSwitchRestart,ForceDirectPlayOptions,WebOSPlayerReviewFixesStartupTrackSwitch}.test.js
```

For browser checks use Linux with Chromium, FFmpeg with libx264 and AAC, and dpkg-deb. Set CHROMIUM to the browser executable if it differs from /usr/bin/chromium. Playwright is a separate test dependency. The following commands run against the unpacked IPK. Omit the extraction and unset LUNA_ROOT to test dist/normal instead.

```bash
tools_dir="$(mktemp -d)"
npm install --prefix "$tools_dir" playwright@1.62.1
export NODE_PATH="$tools_dir/node_modules"
dpkg-deb -x Luna-CX-2.13.0-webOS-Normal.ipk "$tools_dir/package"
export LUNA_ROOT="$tools_dir/package/usr/palm/applications/io.github.vbasilcowich.luna"
cat "$LUNA_ROOT/SOURCE.txt"
node scripts/luna-smoke.mjs --no-hero
node scripts/luna-smoke.mjs --aac
node scripts/luna-smoke.mjs
```

## Observed results

Node 24.22.3, Chromium 156 at 1920 × 1080 and Playwright 1.62.1. The browser uses a webOS user agent and synthetic Jellyfin responses. Desktop Chromium has a different media stack and JavaScript engine from the TV.

| Check | Result |
| --- | --- |
| Package from [85e03a76](https://github.com/vbasilcowich/luna-webos-mixfin/commit/85e03a764b38db27db58531794c649c8e39f6ac5) | Built and extracted. Checked app and service IDs, notices and source revision. 59 JS files in dist/normal/js parsed as ECMAScript 2018. |
| Focused suite | 130 passed. See [full suite comparison](documentations/luna/RESULTADOS.md) for inherited failures. |
| Navigation | Passed with and without the carousel. Back from details restored the second library card. |
| Static MP4 | Playback advanced past one second with synthetic H.264 and silent AAC. |
| Mocked DTS-HD and SRT | PlaybackInfo received audio index 2 and subtitle index 3. The app requested a static MKV. The fixture contains no DTS audio. |

## Physical validation still needed

1. With the device owner's permission, test coexistence, launch, suspend, resume, Magic Remote navigation and exit. Check that the original Litefin app and login remain intact.
2. On a real Jellyfin server, start with H.264/AAC. Check Direct Play, remux or transcode in the dashboard. Record the reason for conversion. Test seeking, resuming, audio switching, subtitles off, external SRT, embedded subtitles, ASS and PGS.
3. For the reference setup (LG OLED55CX6LA, webOS 5, firmware 04.63.25, DTS Restore Plus, Hisense AX5140Q), record HDMI connection, eARC and digital output settings. Compare Auto, DTS enabled and disabled using known legal DTS core and DTS-HD samples. Keep other variables fixed.
4. Record the selected track, server method, audible result, synchronization and receiver indication separately. A generic DTS indicator may reflect core playback. Mark MA and passthrough unknown without independent confirmation. Revert to Auto after testing.

See [how to report results safely](CONTRIBUTING.md) and [open work](PROYECTO.md).

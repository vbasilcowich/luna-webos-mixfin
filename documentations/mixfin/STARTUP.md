# Opening Mixfin on webOS 5

[Español](ARRANQUE.es.md) · [Timing results](STARTUP-TIMES.md) · [Launch artwork](SPLASH.md) · [LG checklist](LG-TESTING.md)

Both entry points open the customizable interface. The player runs inside it for playback and player preferences. A slow startup cannot redirect users to a different login screen.

![Mixfin sign-in with a simulated server](startup/Discovered.png)

## Why Alpha 4 sometimes looked different

Alpha 4 could switch interfaces after a startup error, a 45-second wait or the red key. A screen with **Connect to server** beside **Proxy headers** was the other login screen. Its separate account store could make an existing setup appear to be missing. Since 2.13.4 the [launcher](../../integration/launch.js) has no interface selector, timer or shortcut for that route. Keep the existing app data.

The [renderer](../../integration/moonfin/renderer.js) uses WebGL when available. If the browser declines the initial context, Canvas 2D can draw the same screens using the packaged fonts. Both paths use the same preferences. In **Settings → Appearance**, adjust the menu, Home, library, details and theme. Existing accounts can switch themes without repeating setup. See [visual settings](BRANDING.md).

| Home | Settings → Appearance |
| --- | --- |
| ![Home in Canvas 2D](startup/Home2D.png) | ![Appearance preview](startup/Appearance2D.png) |

[2.13.4](https://github.com/vbasilcowich/luna-webos-mixfin/tree/a4e946f6d213573c81f3ead094239e4d7c54c0bb) passed 1,636 client tests and 261 interface checks. The inventory found 37 non-player routes and 210 Appearance entries. Tests covered a 46-second wait, the red key and R, unavailable scripts, discovery, both entry points, the six setup steps, preview rendering, track selection, synthetic H.264/AAC playback and return to settings. An inventory count cannot predict TV responsiveness.

## Black screen in 2.13.4

The owner could open Mixfin after returning to the LG launcher. The original process may have finished loading in the background or webOS may have opened a fresh page. There is no trace of the incident to distinguish them.

Chromium tests used the extracted 2.13.4 IPK, a simulated account and software WebGL. Navigation counts and `performance.timeOrigin` distinguished a reload from a simulated visibility change or `webOSRelaunch`.

| Condition | Observed result in 2.13.4 |
| --- | --- |
| Delay the first local script, `mixfin-player.js` | The whole 1920 × 1080 frame stayed black before any server request. Releasing the script brought up Home in the same document. |
| Delay the Jellyfin user response | A small indicator remained. If the response arrived in the background, Home appeared on return with one navigation and one user request. |
| Lose the main WebGL context before Home | Internal navigation reached `/home`, but the display stayed dark blue. A visibility change did not recover it. Reloading the document restored the picture. |

## Recovery in Alpha 5

From 2.13.7 the [logo](SPLASH.md) precedes external scripts. In 2.13.8 the launcher listens for `webglcontextlost` on the main canvas during startup. A lost context or a failed essential script offers a manual retry. **Press OK once if prompted.** It reloads the same app. A slow request alone does not trigger a restart. Monitoring ends at the first screen and stays out of playback.

The [context test](../../scripts/mixfin-context-check.mjs) delayed account data and injected a context loss. A healthy context kept waiting. After a loss, the prompt stayed visible when Home data arrived and OK caused one reload. This reproduces a possible failure mechanism. The cause of the earlier LG incident remains unknown. The app cannot handle a frozen process or delays before webOS starts it.

If the problem recurs, report whether the logo appeared, the dots moved and the launch screen repeated when returning. The [Alpha 5 LG report](STARTUP-TIMES.md#lg-cx-result) records a successful launch.

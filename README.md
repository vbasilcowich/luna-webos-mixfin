<p align="center">
  <img src="assets/luna-130.png" alt="Mixfin app icon" width="112" height="112">
</p>

# Mixfin for LG webOS

[Español](README.es.md) · [Test guide](LUNA.md) · [Interface gallery](documentations/mixfin/README.md) · [Roadmap](PROYECTO.md) · [Contributing](CONTRIBUTING.md)

Mixfin is an independent fork of [Litefin](https://github.com/MoazSalem/litefin) with visual integrations from [Moonfin Smart TV](https://github.com/Moonfin-Client/Smart-TV). It is an experimental Jellyfin client for LG TVs, focused on the CX series with webOS 5.

**[Download Alpha 4 for webOS 5 (.ipk)](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.3-alpha.4/Mixfin-2.13.3-Alpha-4-webOS5.ipk)** · [Spanish update and test guide](documentations/mixfin/PRUEBAS-LG.es.md)

**In development · 2.13.8**. The [startup changes](documentations/mixfin/TIEMPO-ARRANQUE.es.md#almacenamiento-lento-en-2138) avoid a second read of the Home cache. The [launch screen](documentations/mixfin/CARGA.es.md) combines a native webOS splash with three animated dots in the app. The package keeps the same ID for in-place updates. The ten-second target still needs a cold-start measurement on LG CX. See the [startup tests](documentations/mixfin/TIEMPO-ARRANQUE.es.md).

**Updating from 2.13.0?** Alpha 4 (2.13.3) uses the same ID, `io.github.vbasilcowich.luna`. Update in place without uninstalling or clearing data. Both published Alpha 1 packages went straight to Alpha 4 in Chromium. Real upgrades depend on webOS retaining storage and Jellyfin accepting the saved session. See the [release and checksums](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.3-alpha.4) and [storage tests](documentations/mixfin/PERSISTENCIA.es.md).

**What changed in Alpha 4**

Settings → About now links to the Mixfin repository, issue tracker, licenses and [privacy notice](PRIVACY.md). In Alpha 4 the interface and video player report `Mixfin for webOS 2.13.3` to Jellyfin. Earlier sessions may still appear under their previous names.

![Mixfin Alpha 4 in Settings](documentations/mixfin/identity/About.png)

## Mixfin identity

Alpha 4 carries the Mixfin mark through launch, sign-in, profile selection and interface setup. The original wizard still offers live previews and remote navigation. Its final step includes **Mixfin** (blue and violet), **Laguna** (sea green) and **Cobre** (amber), alongside the four original themes. You can also switch in Settings → Appearance. Explicit theme selections are preserved.

See the [visual report in Spanish](documentations/mixfin/IDENTIDAD.es.md) for this revision.

![Mixfin sign-in with a simulated server](documentations/mixfin/identity/Welcome.png)

![Mixfin home screen with synthetic media](documentations/mixfin/identity/Home.png)

| Choose a layout | Pick audio and subtitles |
| --- | --- |
| ![Setup wizard and navigation preview](documentations/mixfin/identity/ThemeOptions.png) | ![Movie details with selected audio and subtitles](documentations/mixfin/Selected.png) |
| ![Settings preview](documentations/mixfin/identity/Mixfin.png) | ![Mixfin playback settings](documentations/mixfin/identity/Player.png) |

These are Chromium captures using a simulated server and synthetic artwork. The [gallery](documentations/mixfin/README.md) covers the ten detail layouts, six featured bars and three video library layouts.

## Build the experimental branch

Use Linux with Node.js 24, npm, Git and tar. The first build fetches a pinned Moonfin revision and installs its locked dependencies. Allow several minutes. The task cleans previous build output, including IPKs at the repository root.

```sh
git clone --branch experimental/webos-playback https://github.com/vbasilcowich/luna-webos-mixfin.git
cd luna-webos-mixfin
npm ci
npm run package:webos-normal
```

The output is `Mixfin-2.13.8-webOS-Normal.ipk`. The app ID remains `io.github.vbasilcowich.luna`. Packaging never installs the app.

## Using the remote

1. Sign in to Jellyfin. In the first-run wizard use Up and Down to preview, OK to choose and Back twice to skip. You may need to sign in again after switching from the earlier test interface.
2. Open **Settings → Appearance** to change navigation, rows, card sizes, themes, featured content, library layout, details and screensaver. Some choices depend on your server or a plugin.
3. On the default Frost detail screen, move Up from Play and Right to the track selectors. Choose audio and subtitles, then return to Play. Back from video returns to the previous screen.
4. Open **Settings → Playback → Player** for video and audio options, including DTS. Subtitles and on-screen controls have their own tabs.

Jellyfin is the supported video server for this integration. Other providers, watch parties, external services and physical TV controls are unverified. Read the [test guide and limits](LUNA.md) before sharing results.

## Direct Play

Auto is the DTS default. Enabling DTS manually allows Jellyfin to consider compatible DTS-HD sources for Direct Play. The server may still remux or transcode. A track label and a static stream request do not establish the receiver output. **DTS-HD MA, passthrough and soundbar output remain unverified.** If the track is silent, choose a compatible track or disable DTS.

## Credits and licensing

Based on [Litefin 4393e0c7](https://github.com/MoazSalem/litefin/tree/4393e0c7af01b5dc1467c954eb3832bda5963684) and [Moonfin a678aa24](https://github.com/Moonfin-Client/Smart-TV/tree/a678aa24e5939cba70d5d9571fe0dee322d38838). Thanks to their contributors, Jellyfin, SolidTV, SolidJS and LightningJS.

Mixfin contributions are licensed under [MPL 2.0](LICENSE). See [credits and notices](NOTICE.txt), [third-party terms](licenses/README.md) and the [original Litefin README](https://github.com/MoazSalem/litefin/blob/4393e0c7af01b5dc1467c954eb3832bda5963684/README.md). Moonfin images follow [CC BY-SA 4.0](licenses/Jellyfin-UX-CC-BY-SA-4.0.txt). Screenshots showing those assets are shared under the same terms.

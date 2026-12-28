<p align="center">
  <img src="assets/luna-130.png" alt="Mixfin app icon" width="112" height="112">
</p>

# Mixfin for LG webOS

[Español](README.es.md) · [Test guide](LUNA.md) · [Interface gallery](documentations/mixfin/README.md) · [Roadmap](PROYECTO.md) · [Contributing](CONTRIBUTING.md)

Mixfin is an experimental Jellyfin client for LG TVs. The webOS Normal package combines the [Moonfin Smart TV](https://github.com/Moonfin-Client/Smart-TV) interface with the [Litefin](https://github.com/MoazSalem/litefin) video player. This independent project targets the LG CX generation running webOS 5. Physical device testing is pending.

**[Download Alpha 1 with the new icon (.ipk)](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.0-alpha.1/Mixfin-2.13.0-webOS5-44096271.ipk)** · [LG installation and test guide in Spanish](documentations/mixfin/PRUEBAS-LG.es.md)

Choose `Mixfin-2.13.0-webOS5-44096271.ipk` on the [prerelease page](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.0-alpha.1). Mixfin installs alongside Litefin. It shares an ID with Luna CX Test and retains the original Alpha 1 package version, 2.13.0.

## Mixfin identity

The main branch carries the Mixfin mark through launch, sign-in, profile selection and interface setup. The original wizard still offers live previews and remote navigation. Its final step includes **Mixfin** (blue and violet), **Laguna** (sea green) and **Cobre** (amber), alongside the four original themes. You can also switch in Settings → Appearance. Explicit theme selections are preserved.

See the [visual report in Spanish](documentations/mixfin/IDENTIDAD.es.md) for this revision. The Alpha 1 download above has the new launcher icon and the earlier sign-in screen.

![Mixfin sign-in with a simulated server](documentations/mixfin/identity/Welcome.png)

![Mixfin home screen with synthetic media](documentations/mixfin/identity/Home.png)

| Choose a layout | Pick audio and subtitles |
| --- | --- |
| ![Setup wizard and navigation preview](documentations/mixfin/identity/ThemeOptions.png) | ![Movie details with selected audio and subtitles](documentations/mixfin/Selected.png) |
| ![Settings preview](documentations/mixfin/identity/Mixfin.png) | ![Litefin playback settings](documentations/mixfin/identity/Litefin.png) |

These are Chromium captures using a simulated server and synthetic artwork. The [gallery](documentations/mixfin/README.md) covers the ten detail layouts, six featured bars and three video library layouts.

## Try it

Use Linux with Node.js 24, npm, Git and tar. The first build fetches a pinned Moonfin revision and installs its locked dependencies. Allow several minutes. The task cleans previous build output, including IPKs at the repository root.

```sh
git clone https://github.com/vbasilcowich/luna-webos-mixfin.git
cd luna-webos-mixfin
npm ci
npm run package:webos-normal
```

The output is `Luna-CX-2.13.0-webOS-Normal.ipk`. The launcher shows **Mixfin**. Its ID is `io.github.vbasilcowich.luna`, shared with the earlier Luna CX Test build. Litefin uses a separate ID. Packaging never installs the app.

## Using the remote

1. Sign in to Jellyfin. In the first-run wizard use Up and Down to preview, OK to choose and Back twice to skip. You may need to sign in again after switching from the earlier test interface.
2. Open **Settings → Appearance** to change navigation, rows, card sizes, themes, featured content, library layout, details and screensaver. Some choices depend on your server or a plugin.
3. On the default Frost detail screen, move Up from Play and Right to the track selectors. Choose audio and subtitles, then return to Play. Back from video returns to the previous screen.
4. Open **Settings → Playback → Player** for Litefin playback options, including DTS. The subtitle and OSD tabs also belong to Litefin.
5. If WebGL fails at startup, the earlier Litefin-based interface remains available. Press the red remote button during startup to select it manually. It uses its own sign-in.

Original styles, plugins and credits retain their names. Jellyfin is the supported video server for this integration. Other providers, watch parties, external services and physical TV controls are unverified. Read the [test guide and limits](LUNA.md) before sharing results.

## Direct Play

Auto is the DTS default. Enabling DTS manually allows Jellyfin to consider compatible DTS-HD sources for Direct Play. The server may still remux or transcode. A track label and a static stream request do not establish the receiver output. **DTS-HD MA, passthrough and soundbar output remain unverified.** If the track is silent, choose a compatible track or disable DTS.

## Credits and licensing

Based on [Litefin 4393e0c7](https://github.com/MoazSalem/litefin/tree/4393e0c7af01b5dc1467c954eb3832bda5963684) and [Moonfin a678aa24](https://github.com/Moonfin-Client/Smart-TV/tree/a678aa24e5939cba70d5d9571fe0dee322d38838). Thanks to their contributors, Jellyfin, SolidTV, SolidJS and LightningJS.

Mixfin contributions are licensed under [MPL 2.0](LICENSE). See [credits and notices](NOTICE.txt), [third-party terms](licenses/README.md) and the [original Litefin README](README.Litefin.md). Moonfin images follow [CC BY-SA 4.0](licenses/Jellyfin-UX-CC-BY-SA-4.0.txt). Screenshots showing those assets are shared under the same terms.

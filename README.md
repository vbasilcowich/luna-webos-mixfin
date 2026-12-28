<p align="center">
  <img src="assets/luna-130.png" alt="Mixfin app icon" width="112" height="112">
</p>

# Mixfin for LG webOS

[Español](README.es.md) · [Test guide](LUNA.md) · [Interface gallery](documentations/mixfin/README.md) · [Roadmap](PROYECTO.md) · [Contributing](CONTRIBUTING.md)

Mixfin is an independent fork of [Litefin](https://github.com/MoazSalem/litefin) with visual integrations from [Moonfin Smart TV](https://github.com/Moonfin-Client/Smart-TV). It is an experimental Jellyfin client for LG TVs, focused on the CX series with webOS 5.

**[Download Alpha 5 for webOS 5 (.ipk)](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.8-alpha.5/Mixfin-2.13.8-Alpha-5-webOS5.ipk)** · [Release notes](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.8-alpha.5) · [SHA-256](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.8-alpha.5/SHA256SUMS) · [Install and test](documentations/mixfin/LG-TESTING.md)

**Testing for Beta 1** · This branch builds 2.13.9. See the [test report](documentations/mixfin/BETA-1-RESULTS.md) and [LG checklist](documentations/mixfin/BETA.md). Alpha 5 remains the published download.

## Alpha 5 · 2.13.8

The [LG CX owner](documentations/mixfin/STARTUP-TIMES.md#lg-cx-result) reported that the loading screen appeared correctly, startup took **under ten seconds** and Dolby Vision and Dolby Atmos played without noticeable delay. The [receiver input format](documentations/mixfin/TRUEHD-WEBOS.md) remains unconfirmed. See the [proposed Beta 1 checklist](documentations/mixfin/BETA.md).

<img src="assets/mixfin/splash.png" alt="Mixfin loading screen with the logo and three dots" width="640">

- The [same customizable interface](documentations/mixfin/STARTUP.md) opens on every launch. The [loading screen](documentations/mixfin/SPLASH.md) appears before external scripts. OK retries startup if a required script fails or the main WebGL context is lost during loading.
- Parallel profile reads, fewer repeated server requests and one Home cache lookup reduce startup waits. The player and codec logic are unchanged from Alpha 4.
- **Update in place** using the same installer and app ID `io.github.vbasilcowich.luna`. Keep app data. If you already tested experimental 2.13.8, you have the same IPK. See the [upgrade results](documentations/mixfin/STORAGE.md).

Settings → About links to the Mixfin repository, issues, licenses and [privacy notice](PRIVACY.md).

## Mixfin identity

The Mixfin mark appears at launch, during sign-in, on the profile screen and throughout setup. The original wizard still offers live previews and remote navigation. Its final step includes **Mixfin** (blue and violet), **Laguna** (sea green) and **Cobre** (amber), alongside the four original themes. You can also switch in Settings → Appearance. Explicit theme selections are preserved.

See the [visual report](documentations/mixfin/BRANDING.md) for this revision.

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

The output is `Mixfin-2.13.9-webOS-Normal.ipk`. The app ID remains `io.github.vbasilcowich.luna`. Packaging never installs the app.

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

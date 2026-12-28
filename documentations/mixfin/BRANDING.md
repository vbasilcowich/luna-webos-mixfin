# Mixfin identity, setup and themes

[Español](IDENTIDAD.es.md) · [Current startup behavior](STARTUP.md) · [Gallery](README.md) · [Source notices](../../NOTICE.txt)

The Mixfin mark combines two fins and a play triangle. It appears on the launcher, [loading screen](SPLASH.md), sign-in, profile selection, setup and screensaver. Mixfin is an independent fork of Litefin with visual integrations from Moonfin. The source projects and their licenses appear in the legal notices.

| Sign-in | Profiles |
| --- | --- |
| ![Sign-in](identity/Welcome.png) | ![Test profiles](identity/Profiles.png) |

## About and server discovery

Since Alpha 4, **Settings → About** points to Mixfin source, issues, licenses and privacy information. The interface and embedded player identify themselves to Jellyfin with the webOS package version. Alpha 4 checks covered the two historical About screens and four QR destinations. Since 2.13.4 only the customizable sign-in screen opens at launch.

| About in Alpha 4 | Source QR |
| --- | --- |
| ![Mixfin version](identity/About.png) | ![Repository link](identity/QR-Source.png) |

Discovery asks for public server information on the local network. A Jellyfin server can return a name before sign-in. Selecting it saves typing the address. Access to an account still requires authentication. See [remembered servers and profiles](STORAGE.md).

## Seven themes

Use Up and Down for previews, OK to choose and Right to advance where offered. The last setup step includes Mixfin, Laguna, Cobre, Midnight, Neon Pulse, Glass and 8-bit Hero. **Settings → Appearance** offers the same choices after setup. Explicitly selected themes remain in place. Mixfin is the default for new profiles.

| Setup | Theme selection |
| --- | --- |
| ![Setup](identity/Setup.png) | ![Themes](identity/ThemeOptions.png) |
| **Mixfin** | **Laguna** |
| ![Blue and violet](identity/Mixfin.png) | ![Sea green](identity/Laguna.png) |
| **Cobre** | **Screensaver** |
| ![Amber](identity/Cobre.png) | ![Screensaver](identity/Saver.png) |

## Verification history

The build applies the [identity patch](../../integration/identity.patch), [local palettes](../../integration/moonfin/themes.js) and [project links](../../integration/branding.patch). Screenshots use Chromium, software WebGL, synthetic profiles and test artwork.

The [41a84432 test build](https://github.com/vbasilcowich/luna-webos-mixfin/tree/41a844322d6bb79077c2be54d1e0778624656f4e) used version 2.13.0. Its IPK SHA-256 was `46f9de2a2d7bc89a2bf4939b7ee56571cc3f0a8bee1e5821bf63720781290c9a`. Tests covered discovery, the six setup steps, preview and theme persistence. The inventory included 37 non-player routes and 210 Appearance entries. All 233 focused tests and 261 interface checks passed.

Alpha 4 passed 1,632 client tests and 261 interface checks. The simulated server saw one client identity. The lint check still reported four errors and three warnings in that revision. See [Alpha 5 results](STARTUP-TIMES.md) for subsequent startup changes.

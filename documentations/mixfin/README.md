# Mixfin interface gallery and test results

[Español](../../README.es.md) · [Build and test commands](../../LUNA.md) · [Roadmap](../../PROYECTO.md) · [Credits](../../NOTICE.txt)

**[Alpha 5 · 2.13.8](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.8-alpha.5)** · [Installation and LG tests](LG-TESTING.md) · [Beta 1 checklist](BETA.md)

| Topic | English | Español |
| --- | --- | --- |
| Installation and remote tests | [LG guide](LG-TESTING.md) | [Guía para LG](PRUEBAS-LG.es.md) |
| Beta 1 | [LG checklist](BETA.md) · [2.13.9 results](BETA-1-RESULTS.md) | [Pruebas en LG](BETA.es.md) · [Resultados de 2.13.9](BETA-1-RESULTS.es.md) |
| Performance and LG results | [Startup times](STARTUP-TIMES.md) | [Tiempo de arranque](TIEMPO-ARRANQUE.es.md) |
| Launch and recovery | [Startup](STARTUP.md) | [Arranque](ARRANQUE.es.md) |
| Loading artwork | [Splash screen](SPLASH.md) | [Pantalla de carga](CARGA.es.md) |
| Profile and update tests | [Storage](STORAGE.md) | [Persistencia](PERSISTENCIA.es.md) |
| Playback and chapter fixes | [Playback](EXPERIMENTAL-PLAYBACK.md) | [Reproducción](REPRODUCCION-EXPERIMENTAL.es.md) |
| Audio negotiation | [TrueHD on webOS](TRUEHD-WEBOS.md) | [TrueHD en webOS](TRUEHD-WEBOS.es.md) |
| Original client test comparison | [Results](../luna/RESULTS.md) | [Resultados](../luna/RESULTADOS.md) |
| Themes, About and discovery | [Branding](BRANDING.md) | [Identidad](IDENTIDAD.es.md) |

The settings inventory below was last run on Alpha 4. Both entry points now open the same customizable interface.

The original gallery documents the Alpha 1 Normal package. The package built from [Mixfin 46eafdd9](https://github.com/vbasilcowich/luna-webos-mixfin/tree/46eafdd9ba41966a49378230ac3ef8eac6698949) uses [Moonfin Smart TV 3.2.0](https://github.com/Moonfin-Client/Smart-TV/tree/a678aa24e5939cba70d5d9571fe0dee322d38838) for browsing and [Litefin](https://github.com/MoazSalem/litefin) for Jellyfin video. The images below come from the extracted IPK running in Chromium with a simulated library and original test artwork. Open an image to inspect it at full resolution.

## Seven phases in Alpha 1

| Phase | Implementation | Evidence from the cloud build |
| --- | --- | --- |
| 1. Application and navigation | Package the webOS interface, keep the separate application ID and support top and side navigation. | 37 of 37 non-player route declarations retained. The gallery cycles through three top bars and three sidebars. |
| 2. Personalization | Keep the appearance menu, theme choices, typography, cards, keyboard options and live previews. | 210 of 210 appearance entries retained. Samples use four built-in themes. A remote key sequence changed the clock preference in local storage. |
| 3. Home | Retain featured content, row types, ordering and backdrop settings. | Six featured bars rendered with a rotation of three row styles. |
| 4. Libraries and discovery | Retain library views, search and favorites. | Three video library styles, search and favorites rendered. Three music and three book layout options counted in source. |
| 5. Details | Keep the ten detail layouts, including the Quick Look overlay. | Ten distinct screenshots. Audio and subtitle selection exercised with directional keys and OK in Frost. |
| 6. Profiles and idle behavior | Preserve the setup wizard, profile chooser and screensaver. Reduce the texture budget for older browsers. | Preview, skip, profile selection screen, idle screen and wake exercised. Device memory use remains unmeasured. |
| 7. Video and packaging | Send the selected version, tracks, queue and resume point to the player. Keep the earlier HTML interface as a fallback. | Direct MP4 playback, static MKV request, track indices, Back, player settings and three fallback runs checked. |

## What the 95% target measures

The [inventory](../../scripts/mixfin-inventory.mjs) compares the original and patched settings schemas. It matches each option, toggle, slider, custom control or navigation row once by category, subcategory, kind and key, ID or renderer. Headings are excluded. The playback category and player route are intentionally replaced by Litefin. The inventory also compares the source of ten key files, including Home, Library, Details, Settings, themes and the setup wizard.

| Settings category | Retained | Reference |
| --- | ---: | ---: |
| General | 9 | 9 |
| Appearance | 210 | 210 |
| Account | 12 | 14 |
| Integrations | 31 | 31 |
| About | 13 | 15 |
| Storage | 2 | 2 |
| **Total** | **277** | **281** |

**98.6% of declared non-player settings** remain in Alpha 4. The About screen dropped two promotional links. Mixfin omits the insecure certificate proxy and developer mode keepalive controls because the companion services are absent. Kids Mode has no matching rows in this schema. Some controls depend on the platform, plugin, server or active profile. Routes are counted separately. These figures describe source coverage. They cannot establish a percentage of visual similarity, working combinations or verified features on an LG TV.

## Test results and limits

- [Alpha 5](STARTUP-TIMES.md) passed 1,649 client tests and 261 interface checks. The LG CX owner reported startup in under ten seconds and Dolby Vision and Atmos playback without noticeable delay.
- All 1,632 client tests and 261 interface checks passed for Alpha 4. The [Alpha 1 baseline](../luna/RESULTS.md) documents the original failures and cancellations.
- Syntax parsing with Acorn covered 133 interface asset scripts at ES5 and 59 player and fallback scripts at ES2018. Chromium 156 used a Chrome 68 user agent and software WebGL. It served the extracted files over a simulated HTTP origin because the managed browser blocked local file navigation.
- The [gallery script](../../scripts/mixfin-gallery.mjs) loads ten saved preference combinations and opens routes programmatically. The [playback checks](../../scripts/mixfin-check.mjs) also press keys for track selection, playback, Back and settings. The [setup checks](../../scripts/mixfin-setup.mjs) start from synthetic profiles.
- A generated H.264/AAC MP4 played beyond one second. LG Back code 461 returned to the detail page. The second test selected audio index 2 and subtitle index 3, verified the Jellyfin playback request and saw a static MKV request with DTS enabled. That fixture provided no DTS audio to decode. A real server may choose another playback method.
- LG file access, physical remote operation, decoder access from the embedded player, memory pressure, HDMI output and long sessions still need device testing with permission. DTS-HD MA and soundbar output remain unknown. See the [device checklist](../../LUNA.md#physical-validation-still-needed).

## Setup and profiles

| First run | Navigation preview |
| --- | --- |
| ![First run](Wizard.png) | ![Navigation preview](WizardPreview.png) |

| Profile chooser | Screensaver |
| --- | --- |
| ![Profile chooser](Profiles.png) | ![Screensaver](Screensaver.png) |

## Featured bars

| Classic | MakD |
| --- | --- |
| ![Classic](Home-classic.png) | ![MakD](Home-makd.png) |

| Bookshelf | Gallery |
| --- | --- |
| ![Bookshelf](Home-bookshelf.png) | ![Gallery](Home-gallery.png) |

| Banner | Aya |
| --- | --- |
| ![Banner](Home-banner.png) | ![Aya](Home-aya.png) |

## Video libraries and discovery

| Classic | Modern |
| --- | --- |
| ![Classic](Library-classic.png) | ![Modern](Library-modern.png) |

| Docked | Favorites |
| --- | --- |
| ![Docked](Library-docked.png) | ![Favorites](favorites.png) |

| Search | Settings |
| --- | --- |
| ![Search](search.png) | ![Settings](settings.png) |

## Movie details

| Classic | Modern |
| --- | --- |
| ![Classic](Detail-v1.png) | ![Modern](Detail-v2.png) |

| Spotlight | Nouveau |
| --- | --- |
| ![Spotlight](Detail-v3.png) | ![Nouveau](Detail-v4.png) |

| Minimalist | Stage |
| --- | --- |
| ![Minimalist](Detail-v5.png) | ![Stage](Detail-v6.png) |

| Premiere | Quick Look |
| --- | --- |
| ![Premiere](Detail-v7.png) | ![Quick Look](Detail-v8.png) |

| Frost | Marquee |
| --- | --- |
| ![Frost](Detail-v9.png) | ![Marquee](Detail-v10.png) |

## Playback and return to settings

| Audio selector | Subtitle selector |
| --- | --- |
| ![Audio selector](Audio.png) | ![Subtitle selector](Subtitles.png) |

| Selected streams | Mixfin player settings |
| --- | --- |
| ![Selected streams](Selected.png) | ![Mixfin player settings](Player.png) |

Gallery screenshots by Mixfin contributors, incorporating artwork and interface elements from Moonfin Smart TV and Jellyfin UX, distributed under [CC BY-SA 4.0](../../licenses/Jellyfin-UX-CC-BY-SA-4.0.txt). See [third-party notices](../../licenses/README.md).

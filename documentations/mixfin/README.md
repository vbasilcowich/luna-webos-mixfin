# Mixfin interface gallery and test results

[Español](../../README.es.md) · [Build and test commands](../../LUNA.md) · [Roadmap](../../PROYECTO.md) · [Credits](../../NOTICE.txt)

The Normal package built from [Mixfin 46eafdd9](https://github.com/vbasilcowich/luna-webos-mixfin/tree/46eafdd9ba41966a49378230ac3ef8eac6698949) uses [Moonfin Smart TV 3.2.0](https://github.com/Moonfin-Client/Smart-TV/tree/a678aa24e5939cba70d5d9571fe0dee322d38838) for browsing and [Litefin](https://github.com/MoazSalem/litefin) for Jellyfin video. The images below come from the extracted IPK running in Chromium with a simulated library and original test artwork. Open an image to inspect it at full resolution.

## Seven phases

| Phase | Implementation | Evidence from the cloud build |
| --- | --- | --- |
| 1. Application and navigation | Package the webOS interface, keep the separate application ID and support top and side navigation. | 37 of 37 non-player route declarations retained. The gallery cycles through three top bars and three sidebars. |
| 2. Personalization | Keep the appearance menu, theme choices, typography, cards, keyboard options and live previews. | 210 of 210 appearance entries retained. Samples use four built-in themes. A remote key sequence changed the clock preference in local storage. |
| 3. Home | Retain featured content, row types, ordering and backdrop settings. | Six featured bars rendered with a rotation of three row styles. |
| 4. Libraries and discovery | Retain library views, search and favorites. | Three video library styles, search and favorites rendered. Three music and three book layout options counted in source. |
| 5. Details | Keep the ten detail layouts, including the Quick Look overlay. | Ten distinct screenshots. Audio and subtitle selection exercised with directional keys and OK in Frost. |
| 6. Profiles and idle behavior | Preserve the setup wizard, profile chooser and screensaver. Reduce the texture budget for older browsers. | Preview, skip, profile selection screen, idle screen and wake exercised. Device memory use remains unmeasured. |
| 7. Video and packaging | Send the selected version, tracks, queue and resume point to Litefin. Keep the earlier HTML interface as a fallback. | Direct MP4 playback, static MKV request, track indices, Back, player settings and three fallback runs checked. |

## What the 95% target measures

The [inventory](../../scripts/mixfin-inventory.mjs) compares the original and patched settings schemas. It matches each option, toggle, slider, custom control or navigation row once by category, subcategory, kind and key, ID or renderer. Headings are excluded. The playback category and player route are intentionally replaced by Litefin. The inventory also compares the source of ten key files, including Home, Library, Details, Settings, themes and the setup wizard.

| Settings category | Retained | Reference |
| --- | ---: | ---: |
| General | 9 | 9 |
| Appearance | 210 | 210 |
| Account | 12 | 14 |
| Integrations | 31 | 31 |
| About | 15 | 15 |
| Storage | 2 | 2 |
| **Total** | **279** | **281** |

**99.3% of declared non-player settings** cleared the 95% inventory threshold. Mixfin omits the insecure certificate proxy and developer mode keepalive controls because the companion services are absent. Kids Mode has no matching rows in this schema. Some controls depend on the platform, plugin, server or active profile. Routes are counted separately. These figures describe source coverage. They cannot establish a percentage of visual similarity, working combinations or verified features on an LG TV.

## Test results and limits

- All 261 Moonfin checks and 153 focused Mixfin and Litefin tests passed. The [full regression suite](../luna/RESULTADOS.md) had 1,548 passes, 18 failures and 16 cancellations. All 34 problem locations also appeared in the baseline.
- Syntax parsing with Acorn covered 133 interface asset scripts at ES5 and 59 Litefin scripts at ES2018. Chromium 156 used a Chrome 68 user agent and software WebGL. It served the extracted files over a simulated HTTP origin because the managed browser blocked local file navigation.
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

| Moonfin | MakD |
| --- | --- |
| ![Moonfin](Home-moonfin.png) | ![MakD](Home-makd.png) |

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

| Selected streams | Litefin player settings |
| --- | --- |
| ![Selected streams](Selected.png) | ![Litefin player settings](Litefin.png) |

Gallery screenshots by Mixfin contributors, incorporating artwork and interface elements from Moonfin Smart TV and Jellyfin UX, distributed under [CC BY-SA 4.0](../../licenses/Jellyfin-UX-CC-BY-SA-4.0.txt). See [third-party notices](../../licenses/README.md).

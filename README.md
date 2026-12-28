# Mixfin for LG webOS

[Español](README.es.md) · [Build and test](LUNA.md) · [Roadmap](PROYECTO.md) · [Contributing](CONTRIBUTING.md) · [Licenses and credits](NOTICE.txt)

Mixfin is an experimental Jellyfin client for LG TVs. It combines [Litefin](https://github.com/MoazSalem/litefin)'s player and remote navigation with a home screen, library and details view inspired by [Moonfin Smart TV](https://github.com/Moonfin-Client/Smart-TV). It is an independent community project.

![Home with the Libraries shortcut selected and a synthetic media collection](documentations/luna/Inicio.png)

| Browse the library | Choose what to play |
| --- | --- |
| ![Library with the second title selected](documentations/luna/Biblioteca.png) | ![Details with Play selected and track controls alongside](documentations/luna/Ficha.png) |

These screenshots use a simulated server and original test artwork.

## Try a build

The initial target is **webOS 5 on the LG CX**. The launcher shows **Luna CX Test**. The application ID is `io.github.vbasilcowich.luna` and the discovery service has its own ID. This is designed to coexist with Litefin. Physical TV testing is still pending.

Use Node.js 24 and npm in a fresh checkout. The packaging task cleans previous build output, including IPKs in the repository root.

```sh
git clone https://github.com/vbasilcowich/luna-webos-mixfin.git
cd luna-webos-mixfin
npm ci
npm run package:webos-normal
```

The result is `Luna-CX-2.13.0-webOS-Normal.ipk`. Building does not install anything on your TV. See [the test guide](LUNA.md) to exercise the app without a TV or a Jellyfin account.

## Using the remote

| Where | Controls |
| --- | --- |
| Home | Press Up from the first row for featured titles, then Up again for shortcuts. With the carousel off, Up goes straight to the shortcuts. |
| Shortcuts | Use Left and Right, then OK. Libraries focuses My Media or opens the sidebar if that row is hidden. Down or Back returns to the content. |
| Library | Move between cards with the arrows. OK opens details. Back restores the previous card. |
| Details | Choose audio and subtitles before playback, or change tracks in the player. |

## Playback and test status

Direct Play depends on the source, selected tracks, server and TV. The desktop tests cover navigation, track negotiation and static H.264/AAC playback. The full inherited test suite still has [known failures and timeouts](documentations/luna/RESULTADOS.md).

DTS defaults to Auto. Enabling DTS manually allows Jellyfin to consider DTS-HD tracks for Direct Play. A track label or a Direct Play session cannot confirm lossless output. **DTS-HD MA, passthrough and soundbar output are unverified.** If the track is silent, try a compatible track or disable DTS.

## Credits and licensing

Based on [Litefin at 4393e0c7](https://github.com/MoazSalem/litefin/tree/4393e0c7af01b5dc1467c954eb3832bda5963684). The interface was adapted using [Moonfin at a678aa24](https://github.com/Moonfin-Client/Smart-TV/tree/a678aa24e5939cba70d5d9571fe0dee322d38838) as the design reference. Thanks to both teams and the Jellyfin community.

Mixfin contributions are licensed under [MPL 2.0](LICENSE). See [NOTICE.txt](NOTICE.txt) for upstream declarations, third-party terms and source availability. [Original Litefin README](README.Litefin.md).

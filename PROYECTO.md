# Mixfin roadmap

Track progress in the [webOS 5 validation milestone](https://github.com/vbasilcowich/luna-webos-mixfin/milestone/1). Reports in English and Spanish are welcome.

## [Alpha 4 for webOS 5](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.3-alpha.4)

The published Alpha 4 package uses version 2.13.3. See the [LG guide](documentations/mixfin/PRUEBAS-LG.es.md) for update steps and hardware checks.

## Experimental branch · 2.13.8

- [x] [Single startup interface, remote and preview checks](documentations/mixfin/ARRANQUE.es.md).
- [x] [Compare simulated launches and bound optional discovery](documentations/mixfin/TIEMPO-ARRANQUE.es.md).
- [x] [Test startup with HTTP 404 responses from a Jellyfin server without the optional plugin](documentations/mixfin/TIEMPO-ARRANQUE.es.md#segunda-ronda-con-jellyfin-sin-complemento).
- [x] [Match the native webOS splash to the animated first frame and verify the transition to Home](documentations/mixfin/CARGA.es.md).
- [x] [Compare slow storage with and without a settings migration and verify one Home cache read per load](documentations/mixfin/TIEMPO-ARRANQUE.es.md#almacenamiento-lento-en-2138).
- [x] [Test a lost WebGL context before Home and keep manual retry available](documentations/mixfin/ARRANQUE.es.md#pantalla-negra-al-abrir-la-2134).
- [x] [LG CX owner reported a working launch screen and a load time under ten seconds](documentations/mixfin/TIEMPO-ARRANQUE.es.md#resultado-en-la-lg-cx).
- [x] [LG CX owner reported Dolby Vision and Dolby Atmos playback with no noticeable delay](documentations/mixfin/TRUEHD-WEBOS.es.md#prueba-de-reproducción-con-la-2138).
- [ ] Time repeated cold starts from the launcher to a visible D-pad focus move. Check wake, previews and profile recovery separately.

## Available for desktop testing

- [x] Separate webOS application and service IDs, Normal build and launcher icons.
- [x] Mixfin home, video libraries, details and remote navigation.
- [x] Selectable layouts, themes, colors, fonts, cards and navigation.
- [x] Row options, featured bars, setup wizard and live settings previews.
- [x] Search, favorites, profiles, screensaver and renderer budgets.
- [x] [Seven-phase inventory, gallery and validation limits](documentations/mixfin/README.md).
- [x] Mixfin playback paths, track selection, capability negotiation and static stream checks.
- [x] [Mixfin About screens, project links and QR destinations](documentations/mixfin/IDENTIDAD.es.md).
- [x] [Simulated direct updates from both Alpha 1 packages, Alpha 2 and Alpha 3](documentations/mixfin/PERSISTENCIA.es.md).
- [x] [Source notices](NOTICE.txt), [build instructions and test results](LUNA.md).

## Before a hardware-tested release

- [ ] Verify coexistence, file loading, DB8, memory pressure, lifecycle, player frame access and Magic Remote on LG CX.
- [ ] Validate audio, subtitle switching and Jellyfin playback decisions against a real server.
- [ ] Record DTS core, DTS-HD and receiver output independently. Leave unobserved modes unconfirmed.
- [ ] Check session and preference recovery on a physical LG after an in-place update. Verify player settings separately from the active profile.
- [ ] Recheck source availability, applicable dependency licenses and package contents for the exact release revision.

## Maintainer setup

The owner can run `node scripts/setup-mixfin-project.mjs` with GitHub CLI authenticated for user Projects write access. It creates or reuses the owner's Luna webOS Mixfin project, links this repository and adds the milestone's issues. It leaves project visibility unchanged. The repository milestone works independently of Projects.

# Mixfin roadmap

Track progress in the [webOS 5 validation milestone](https://github.com/vbasilcowich/luna-webos-mixfin/milestone/1). Reports in English and Spanish are welcome.

## Available for desktop testing

- [x] Separate webOS application and service IDs, Normal build and launcher icons.
- [x] Moonfin home, video libraries, details and remote navigation.
- [x] Selectable layouts, themes, colors, fonts, cards and navigation.
- [x] Row options, featured bars, setup wizard and live settings previews.
- [x] Search, favorites, profiles, screensaver and renderer budgets.
- [x] [Seven-phase inventory, gallery and validation limits](documentations/mixfin/README.md).
- [x] Litefin playback paths, track selection, capability negotiation and static stream checks.
- [x] [Source notices](NOTICE.txt), [build instructions and test results](LUNA.md).

## Before a hardware-tested release

- [ ] Verify coexistence, file loading, DB8, memory pressure, lifecycle, player frame access and Magic Remote on LG CX.
- [ ] Validate audio, subtitle switching and Jellyfin playback decisions against a real server.
- [ ] Record DTS core, DTS-HD and receiver output independently. Leave unobserved modes unconfirmed.
- [ ] Reproduce the [inherited failures and cancellations](documentations/luna/RESULTADOS.md) and prioritize webOS playback.
- [ ] Recheck source availability, applicable dependency licenses and package contents for the exact release revision.

## Maintainer setup

The owner can run `node scripts/setup-mixfin-project.mjs` with GitHub CLI authenticated for user Projects write access. It creates or reuses the owner's Luna webOS Mixfin project, links this repository and adds the milestone's issues. It leaves project visibility unchanged. The repository milestone works independently of Projects.

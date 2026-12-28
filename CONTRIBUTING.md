# Contributing to Mixfin

English and Spanish reports are welcome. Use [Mixfin issues](https://github.com/vbasilcowich/luna-webos-mixfin/issues) for this build. Before reporting a problem upstream, reproduce it in the appropriate unmodified client.

## Project language

Write project documentation, code comments and release notes in English. Keep the primary guide at its English path. Spanish companions on GitHub use `.es.md` with links in both directions. Keep versions, instructions and reported results aligned. Preserve localized interface strings, language examples, source credits and original license notices.

## Report a problem

1. Give the commit, webOS and Jellyfin versions, device family and exact remote button sequence. Describe where the focus lands and where you expected it.
2. For playback, specify container, video codec, selected audio and subtitle formats, and Jellyfin's playback method and conversion reason. Distinguish the track label, server decision and sound system readout. Mark anything you cannot verify as unknown.
3. Use synthetic media or content you can share. Remove personal identifiers, addresses, authorization headers, full playback URLs, pairing codes and tokens. Never upload configuration backups or raw session logs. Use private security reporting if available for sensitive findings.

## Make a change

Start a branch from main. Keep changes scoped to webOS where possible. Preserve the separate package ID and service namespace. Use the existing focus manager, player and localization helpers. Check both the remote-only path and Back from overlays. See [the test guide](LUNA.md).

Include a regression test when practical, list the commands you ran and identify any checks requiring hardware. Use synthetic screenshots for visual changes. Preserve existing credits and license headers. Add source, version and redistribution terms for each new dependency or asset. Submit your own changes under [MPL 2.0](LICENSE).

## Update the visual integration

The source revision is pinned in [scripts/mixfin-ui.mjs](scripts/mixfin-ui.mjs). Keep integration changes in [moonfin.patch](integration/moonfin.patch), visual edits in [identity.patch](integration/identity.patch) and the bridge in [integration/moonfin](integration/moonfin). Changes under `.build` are temporary. Keep the cache, downloaded dependencies, local sessions and binaries out of commits.

When updating the revision, review upstream notices, rerun the [inventory](scripts/mixfin-inventory.mjs) and compare the old and new categories and routes. Report any lost controls, even if the total still meets the threshold. Build the Normal IPK and check both playback and the fallback. See [the visual samples](documentations/mixfin/README.md).

## Track Litefin upstream

```sh
git remote add upstream https://github.com/MoazSalem/litefin.git
git remote set-url --push upstream DISABLED
git fetch --no-tags upstream development
git diff 4393e0c7af01b5dc1467c954eb3832bda5963684 upstream/development -- src/webos src/player
```

The public import has different commit IDs. Compare upstream changes against the original pinned revision above and port selected changes on a review branch. Check notices, font availability, service IDs and workflows before merging. Existing upstream workflows are archived outside the active workflows directory.

## Project identity

Mixfin is an independent fork of Litefin with visual integrations from Moonfin. Keep [source notices](NOTICE.txt) with the distributed code. Use [the shared metadata](src/utils/Mixfin.js) for About and Jellyfin identification. Apply [branding.patch](integration/branding.patch) to the pinned visual source through the packaging script. Verify the four fallback QR assets whenever their targets change.

Keep storage keys, service IDs, third-party plugin endpoints and existing theme IDs stable. The [original release workflows](https://github.com/MoazSalem/litefin/tree/4393e0c7af01b5dc1467c954eb3832bda5963684/.github) belong to the upstream project. The supported package here is webOS Normal. Other build targets retain platform and plugin identifiers from the original code and are unverified.

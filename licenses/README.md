# License and source guide

The root [LICENSE](../LICENSE) is the same MPL 2.0 text as the one in the original GitHub repository, in [Litefin](https://github.com/MoazSalem/litefin/blob/4393e0c7af01b5dc1467c954eb3832bda5963684/LICENSE) and in [Moonfin](Moonfin-MPL-2.0.txt). See [NOTICE.txt](../NOTICE.txt) for credits and changes.

## Scope of the review

Litefin's npm license field dates to [January 2026](https://github.com/MoazSalem/litefin/commit/14ee43cb). Its maintainer subsequently [added MPL 2.0](https://github.com/MoazSalem/litefin/commit/665dacc9e08b552ee9ff9ea044ef09e13385aa46) and the [upstream README](https://github.com/MoazSalem/litefin/blob/4393e0c7af01b5dc1467c954eb3832bda5963684/README.md#license) explicitly states MPL 2.0. The npm field remained GPL-2.0 in that revision. We follow the explicit license and README for the webOS application. This records the discrepancy without asserting that any separately licensed work has been relicensed. Seek clarification from the relevant rights holders where needed.

The public import retains the upstream commit structure and human credits. Commit IDs differ because metadata was normalized and a historical package, tool configuration and font files without clear redistribution terms were excluded. The original Litefin revision is pinned in the notice. The archived Tizen, Android, desktop, plugin and experimental native build targets have separate dependencies and are outside the webOS Normal package review. See also [Starfish notices](../webos-starfish/native/THIRD-PARTY-NOTICES.md) and [reference notices](../webos-starfish/phase3d-reference/THIRD-PARTY-NOTICES.md).

## webOS Normal

- [Fonts](Fonts.txt) lists the credits extracted from the bundled fonts and the applicable terms. Atkinson Hyperlegible is provided unchanged. Former Kitty, Proxima Nova and RETROTECH preferences resolve to Dancing Script, Inter and Silkscreen respectively. These alternatives keep the original open font files unchanged.
- [JavaScript](Dependencies.txt) contains dependency notices. Exact npm versions and integrity values are in [package-lock.json](../package-lock.json). The [patches](../patches) directory records local changes to core-js and libjass. webostvjs ships an Apache 2.0 license file.
- [Subtitle worker](Octopus.txt) contains the copyright and license file shipped in @jellyfin/libass-wasm 4.2.4. The [source tree with submodule revisions and build instructions](https://github.com/jellyfin/JavascriptSubtitlesOctopus/tree/2d4ec9b16a639f23733cd32982e09e0eb757f092) corresponds to v4.2.4. The worker and WebAssembly module are separate files. Rebuild the worker from that tree and replace its dist/js files in node_modules/@jellyfin/libass-wasm before packaging to use a modified build.

Before distributing binaries, archive the exact source, applicable library sources and build scripts, provide recipients with access to them, and preserve the notices. Check the source link in SOURCE.txt, especially for local modifications. Recheck licenses when changing dependencies, fonts or build targets.

## Mixfin identity

The [launcher symbol](../assets/luna.svg), [Mixfin wordmark and background](../assets/mixfin) and their exports are available under [CC BY-SA 4.0](Jellyfin-UX-CC-BY-SA-4.0.txt). Credit Mixfin contributors and indicate modifications. The [UI patch](../integration/identity.patch) and [additional palettes](../integration/moonfin/themes.js) are distributed under MPL 2.0. The palettes extend Moonfin’s schema. Names of upstream services and styles identify their respective projects.

## Moonfin interface in the integrated package

The [pinned source](https://github.com/Moonfin-Client/Smart-TV/tree/a678aa24e5939cba70d5d9571fe0dee322d38838), [local patch](../integration/moonfin.patch), [playback bridge](../integration/moonfin) and [packaging code](../scripts/mixfin-ui.mjs) reproduce the UI. The UI uses Moonfin's patched SolidTV renderer. The list of renderer changes is in [the pinned patch script](https://github.com/Moonfin-Client/Smart-TV/blob/a678aa24e5939cba70d5d9571fe0dee322d38838/scripts/patch-renderer.mjs). Preserve its Apache notices, the package's generated component notices, the font and reader licenses and [image terms](Jellyfin-UX-CC-BY-SA-4.0.txt). The [Mixfin privacy notice](../PRIVACY.md) describes the integrated client. Server connections, enabled services, theme downloads, external artwork and profile sync depend on the selected settings. The packaged client does not install a certificate proxy or device management service.

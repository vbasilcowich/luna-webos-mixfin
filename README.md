# Mixfin v2.13.0-alpha.1 · LG webOS 5

[Prerelease](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.0-alpha.1) · [Guía de instalación y pruebas](Guia-Mixfin-LG.es.md) · [Checksums](SHA256SUMS)

Only the IPK is needed to install Mixfin. This distribution branch keeps the binary and corresponding dependency sources separate from main.

- [Mixfin source, build scripts and patches](https://github.com/vbasilcowich/luna-webos-mixfin/tree/46eafdd9ba41966a49378230ac3ef8eac6698949) · [Notices](https://github.com/vbasilcowich/luna-webos-mixfin/blob/46eafdd9ba41966a49378230ac3ef8eac6698949/NOTICE.txt) · [Licenses](https://github.com/vbasilcowich/luna-webos-mixfin/tree/46eafdd9ba41966a49378230ac3ef8eac6698949/licenses)
- Moonfin-a678aa24-source.tar.gz contains the files selected by the Mixfin build before applying the integration patch, from [Moonfin Smart TV](https://github.com/Moonfin-Client/Smart-TV/tree/a678aa24e5939cba70d5d9571fe0dee322d38838). The build uses the pinned Git object and the included lockfile.
- JavascriptSubtitlesOctopus-4.2.4-source.tar.xz includes [the source of the subtitle worker](https://github.com/jellyfin/JavascriptSubtitlesOctopus/tree/2d4ec9b16a639f23733cd32982e09e0eb757f092), its build scripts and seven pinned library submodules. See [the rebuild notes and notices](https://github.com/vbasilcowich/luna-webos-mixfin/blob/46eafdd9ba41966a49378230ac3ef8eac6698949/licenses/README.md).

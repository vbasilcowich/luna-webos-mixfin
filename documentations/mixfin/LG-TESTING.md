# Mixfin Alpha 5 for LG webOS 5

[Download the IPK](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.8-alpha.5/Mixfin-2.13.8-Alpha-5-webOS5.ipk) · [SHA256SUMS](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.8-alpha.5/SHA256SUMS) · [Release](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.8-alpha.5) · [Source](https://github.com/vbasilcowich/luna-webos-mixfin/tree/v2.13.8-alpha.5) · [Español](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.8-alpha.5/Guia-Mixfin-Alpha-5.es.md)

Mixfin is an independent fork of Litefin with visual integrations from Moonfin. Alpha 5 distributes the experimental **2.13.8** package unchanged. If you already tested that package, keep it installed. The app ID is `io.github.vbasilcowich.luna`. Litefin uses a separate ID.

An OLED55CX6LA owner reported a visible loading screen, startup in under ten seconds and Dolby Vision and Dolby Atmos playback with no noticeable delay. This was an observation on one setup. The exact audio format received over eARC remains unknown.

## 1. Check the file and update in place

Compare the download with the 16,341,478-byte release file. Stop if the SHA-256 differs.

```text
3a1947f45d2b86b1c184f2e0dd25354558d226280c7b54f94fc04651a6f797ff
```

Run the command for your computer in the download folder.

| Platform | Command |
| --- | --- |
| Windows PowerShell | `Get-FileHash .\Mixfin-2.13.8-Alpha-5-webOS5.ipk -Algorithm SHA256` |
| Linux | `sha256sum Mixfin-2.13.8-Alpha-5-webOS5.ipk` |
| macOS | `shasum -a 256 Mixfin-2.13.8-Alpha-5-webOS5.ipk` |

For an upgrade, privately record the profile, server, language, theme, menu position, DTS and TrueHD preferences first. Close Mixfin. Use the same installer and installation method to update the existing app. **Cancel if prompted to uninstall or erase data.** Confirm the app ID and version increase, for example from Alpha 4 (2.13.3) to 2.13.8.

Check **Settings → About → 2.13.8** and compare the profile and preferences on two launches. Recheck player preferences before testing audio. Browser tests retained these values across simulated upgrades. A TV can clear local settings even if webOS DB8 restores account data. A revoked session requires a fresh login. If something is missing, preserve the current data and report it. See [storage and migration](https://github.com/vbasilcowich/luna-webos-mixfin/blob/experimental/webos-playback/documentations/mixfin/STORAGE.md).

## 2. Install from a computer

If the TV already accepts IPKs, use its existing trusted setup and go to step 4. On a modified TV, leave the current development environment, firmware and audio modules alone.

On an unmodified TV without a development setup, follow [LG Developer Mode](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app) and use [webOS Dev Manager](https://github.com/webosbrew/dev-manager-desktop/releases/latest).

1. Connect the TV and computer to the same trusted local network. Install Developer Mode from LG Content Store, sign in with an LG developer account, enable Dev Mode Status and accept the restart.
2. Open Developer Mode again, enable Key Server and read the local address and pairing phrase.
3. In Dev Manager, choose Add Device and the Developer Mode connection. Enter the address and pairing phrase locally. If prompted, use port 9922 and user `prisoner`. Keep pairing details private and leave router ports closed.
4. Choose Apps → Install from a local file, select the verified IPK and check the destination and app ID. Open Mixfin from the LG launcher.
5. Connect to a Jellyfin server accessible from the TV. A test account keeps playback progress separate. If Litefin is installed, check its session separately.

In LG Developer Mode, check Remain Session and use Extend before expiry. LG may remove development apps when the mode expires. To remove Mixfin, target only its own ID. Removal may erase its data.

## 3. Time startup and check remote navigation

- [ ] Use a saved profile. Fully close the app between three runs. Time each from pressing the icon to the first successful focus move. Record when the logo appears and whether a selectable row is available. Record resume times separately. Keep PIN protection enabled where configured.
- [ ] Look for the Mixfin logo and loading dots. With reduced motion the indicator can be static. If an error offers a retry, press OK and record what happened. When Home has no items in the first rows, Down may need a second press after a row fills.
- [ ] Use the D-pad, OK and Back first, then the Magic Remote pointer. Check setup previews, change rows on Home and browse deep into a library. Look for a single visible focus indicator.
- [ ] On a Frost details page, use Up and Right from Play to choose audio, then select subtitles below. Back should close the selector. Play, pause, seek and return to the same item and scroll position.
- [ ] Try search, favorites, the four links in About and a visible appearance preference. Reopen the app and check persistence. Test suspend and resume separately.

## 4. Check Direct Play in Jellyfin

1. Start with a known 1080p H.264 MP4, stereo AAC and subtitles off. Use automatic playback with forced transcoding off and sufficient bandwidth.
2. Play for a minute. Identify the active session in the Jellyfin dashboard by client, title and playback time. Record Direct Play, remux, transcode or unknown, the input and output streams and any reason for conversion. A remux can copy video and convert audio.
3. Seek 30 seconds, check sync, stop and resume. Repeat with MKV and recheck the session after every track change.
4. Where available, compare HEVC Main 10, HDR10, Dolby Vision, AC-3, E-AC-3 with and without Atmos, DTS and lossless tracks one variable at a time. Include a known remux and a server transcode. Record actual behavior for each sample.

## 5. Compare DTS, DTS-HD and Dolby TrueHD

Keep volume low and TV, eARC, receiver and audio module settings fixed. Stop on noise or silence. Use known tracks and subtitles off. Save the original Mixfin preferences and restore them after any optional comparisons.

| Sample | Mixfin DTS preference | Check |
| --- | --- | --- |
| DTS | Default | Server output, audible sound and receiver display |
| DTS-HD MA or HRA | Default | Method change, silence or fallback |
| Same DTS-HD | Force On, optional | Whether Jellyfin preserves the track and the receiver identifies HD |
| Same DTS-HD | Force Off, optional | Whether compatible conversion restores audio |

Restart the same scene between comparisons. Switch to a known AAC or AC-3 track and back during playback. Check position, gaps and sync. A receiver showing DTS may be using the core alone.

For TrueHD, start with the existing preference and automatic native playback. Select the track explicitly. Record its index and the output codec in Jellyfin. Compare DD+ from the same file if available. Re-select the original track after any conversion and check the new session. Forced TrueHD is experimental and can cause silence. Record the chosen track, server output and receiver input separately. Direct Play describes delivery to the TV. An Atmos indicator can accompany DD+ or TrueHD. Mark the carrier unconfirmed unless the receiver identifies it. See [TrueHD diagnostics](https://github.com/vbasilcowich/luna-webos-mixfin/blob/experimental/webos-playback/documentations/mixfin/TRUEHD-WEBOS.md).

## 6. Check subtitles

- [ ] Use known audio and the same dialogue scene. Compare subtitles off with external SRT. Check accents, line breaks and timing.
- [ ] Change language or embedded track during playback. Seek in both directions. Check for overlapping captions or changed audio.
- [ ] Turn subtitles off, stop and resume. Record the restored track.
- [ ] Test ASS/SSA and PGS separately where available. Check styling, placement and the server method, including subtitle burn-in.

## 7. Report a result

Use [navigation](https://github.com/vbasilcowich/luna-webos-mixfin/issues/1), [playback and subtitles](https://github.com/vbasilcowich/luna-webos-mixfin/issues/2) or [DTS](https://github.com/vbasilcowich/luna-webos-mixfin/issues/3). Send one case at a time. Remove names, addresses, tokens, pairing codes, playback URLs and credentials. Avoid full logs.

```text
Mixfin 2.13.8 Alpha 5
Previous version and settings retained after two starts =
LG model, webOS, firmware and Jellyfin version =
Cold starts, resumes and remote or pointer =
Steps, expected and observed behavior =
Container, video, selected audio and subtitles =
Jellyfin method, output streams and conversion reason =
Audio module, Mixfin preferences, connection and eARC =
Sound, sync and exact receiver display =
Result (pass, fail, unconfirmed or untested) =
```

# Updates, servers and profiles on webOS

[Español](PERSISTENCIA.es.md) · [Upgrade instructions](LG-TESTING.md#1-check-the-file-and-update-in-place) · [Privacy](../../PRIVACY.md)

## Updating to Alpha 5

Mixfin keeps app ID `io.github.vbasilcowich.luna`, DB8 kind `io.github.vbasilcowich.luna:1` and the `mixfin_` local key prefix. The version number is separate from the keys. Use the same installer to update in place. Cancel if prompted to uninstall or erase data. Owners already running the tested experimental 2.13.8 can keep that installation.

A browser test opened the extracted Alpha 4 (2.13.3) with a synthetic Jellyfin profile, closed it and opened Alpha 5 (2.13.8) twice on the same origin. Both launches recovered the server, authenticated session, theme, language, menu position, DTS and TrueHD preferences. The client reported `Mixfin for webOS 2.13.8`. Choosing TrueHD led to a static MKV request. Earlier simulations covered 2.13.4 and 2.13.7 to 2.13.8.

The owner previously reported that 2.13.4 kept settings and servers. The 2.13.8 report covered startup and playback. It did not document all settings across a specific physical upgrade. A browser cannot reproduce the installer, webOS storage policy, expired sessions or revoked server credentials.

## Earlier direct upgrades to Alpha 4

Both Alpha 1 IPKs reported 2.13.0. Each was tested independently against Alpha 4 with an in-memory DB8 bridge and synthetic local storage. Simulations also covered Alpha 2 and Alpha 3. These older results describe specific tested upgrade paths.

| Storage available after the update | Profile and interface | Manual DTS and TrueHD |
| --- | --- | --- |
| Local data, DB8 unavailable | Restored on two launches | Both retained |
| Local data, DB8 empty | Restored and written back to DB8 | Both retained |
| DB8 profile and settings only | Restored on two launches | Both local keys missing |
| Neither store | No local recovery source | No local recovery source |

The last row is a recovery limit. The first three were simulated. Test setup must allow the old app to finish saving before inspecting data. Writing directly into storage while the old app runs can conflict with its pending writes.

## Storage behavior and privacy

- An empty DB8 response allows recovery from local settings, wizard state, device ID, servers and active profile. DB8 updates use the existing record ID and revision. If DB8 is slow to open, a DB8-only profile may be unavailable for that launch.
- Mixfin attempts to save on hide or close. Abrupt termination, low storage, access denied to both stores or server-side preference sync can affect the result.
- Discovery can remember up to eight recent Jellyfin addresses for seven days. Hold OK on a recent entry to forget it. Live discovery can find it again. A discovered address is separate from an authenticated account.
- Profiles can include a name, user ID and revocable token. Treat DB8 and local storage as sensitive. The client has no verified secure keychain on webOS 5. Keep login data, backups, logs and network addresses private. Sign out and revoke device access before transfer.

Run `node --test tests/MixfinPersistence.test.js` for storage checks. On a physical update, privately compare settings, PIN, profile, server and player preferences over two launches. Report the starting version, installer and missing categories only. Preserve the installation if recovery fails.

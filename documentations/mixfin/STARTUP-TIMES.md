# How quickly can a viewer use Mixfin?

[Español](TIEMPO-ARRANQUE.es.md) · [Reproduce the benchmark](../../LUNA.md#timing-the-first-focus-move) · [Recovery](STARTUP.md) · [Beta checklist](BETA.md)

## LG CX result

The owner of an **LG OLED55CX6LA, webOS 5, firmware 04.63.25** reported more than 30 seconds with a saved server before optimization. On experimental **2.13.8**, distributed unchanged as [Alpha 5](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.8-alpha.5), the loading screen appeared correctly and the app loaded **in under ten seconds**. The owner also reported [Dolby Vision and Atmos playback without noticeable delay](TRUEHD-WEBOS.md#alpha-5-on-the-lg-cx).

This meets the perceived startup target for that observation. The report did not distinguish a cold launch from resume or time the first remote move. To compare three cold runs, keep the same profile, network and theme. Close the app fully between runs. Start at the icon, record the logo and Home, then press Down and confirm focus moves and Up returns. Report all three times, their median and the slowest. Record resume separately.

## Published IPK

[Source b0783fb0](https://github.com/vbasilcowich/luna-webos-mixfin/tree/b0783fb018e54d60bcac5ebcf295ad9e14a77996) · `io.github.vbasilcowich.luna` · 16,341,478 bytes · SHA-256 `3a1947f45d2b86b1c184f2e0dd25354558d226280c7b54f94fc04651a6f797ff`

Each test opened the extracted IPK in a fresh Chromium process using a synthetic saved account and device ID. Timing starts at document navigation and ends at the first visible Down move after the splash clears. The benchmark repeats the key if no row is ready and verifies the return with Up. The webOS process launch and native splash precede this clock.

| DB8 per operation | Server per request | Settings and CPU | Seconds to first move |
| --- | --- | --- | ---: |
| 150 ms | 60 ms | Migrated, normal | 1.810 / 1.929 / 2.318 |
| 1,150 ms | 60 ms | Migration pending, normal | 7.873 |
| 1,150 ms | 60 ms | Migrated, normal | 7.717 |
| 250 ms | 1,000 ms | Migration pending, 4× slowdown | 7.628 |

The median of the three ordinary runs was **1.929 s**. Each stress case ran once. All six were below ten seconds in this simulation. The client suite passed 1,649 tests and the interface suite passed 261 checks. Separate package tests covered retry, PIN protection during a pending response, [saved profiles](STORAGE.md), track selection and static media requests.

### First press

With empty resume rows, two of four early single-press Canvas 2D runs showed Home without moving focus. Holding the four Latest responses confirmed that Down could arrive before the first selectable title. Another press worked once titles arrived. A test that withheld responses until a keypress also blocked loading, so the repeat used an independent delay.

When Continue Watching had a title, one press worked in three Canvas 2D runs and one WebGL run. With an extra 1.2 s delay for Latest and empty progress rows, Home appeared at 1.147 s and focus moved at 2.643 s with local storage. With DB8 at 150 ms these were 3.016 s and 3.098 s. Check the first press on a TV with both types of library.

## Changes since 2.13.4

### Parallel startup reads

In 2.13.5 [independent reads](../../integration/moonfin/startupReads.js) start together. Consumers get their own copies. Writes and deletes invalidate a key. The temporary cache clears at setup lookup, data removal or after eight seconds. [DB8 initialization](../../integration/launch-performance.patch) is shared, with 1.5 s per service registration and a 1.5 s read probe. A slow DB8 can leave a DB8-only profile temporarily unavailable. Local data remains usable. Normal writes retain their ordering.

The [packager](../../scripts/mixfin-ui.mjs) offers four local scripts for preload. Optional games discovery has a 1.2 s wait per request during initial Home loading. Results can arrive later and must belong to the same account. Authentication, PIN and library access checks remain in place.

| Simulated condition | 2.13.4 (s) | 2.13.5 (s) |
| --- | ---: | ---: |
| DB8 150 ms, Canvas 2D, median of three | 4.936 | 2.637 |
| Both DB8 services silent | 11.081 | 3.948 |
| Registration succeeds, read probe silent | 4.012 | 2.822 |
| CPU slowdown 4×, DB8 250 ms | 11.770 | 5.438 |
| Software WebGL, DB8 150 ms | 6.209 | 3.884 |
| Local storage only, median of seven | 1.025 | 1.019 |
| Games index silent, DB8 120 ms | No move at 72.111 | 3.908 |

### Jellyfin without the games plugin

2.13.5 could request the same missing index three times. 2.13.6 reuses a 404 for the same server and session until Home appears or ten seconds pass. It never writes this response to disk. Authentication or server errors can be retried.

| 4× CPU slowdown, DB8 250 ms | 2.13.4 (s) | 2.13.5 (s) | 2.13.6 (s) |
| --- | ---: | ---: | ---: |
| 500 ms per server request | 12.271 | 8.924 | 7.952 |
| 1,000 ms per server request | 13.205 | 10.334 | 9.112 |

Earlier tests generated a device ID on every launch. With an existing device ID, three-run medians for 2.13.4 and 2.13.6 were 4.129 and 1.822 s at 60 ms per request, and 13.657 and 8.473 s under load at 1,000 ms. See [2.13.7 splash checks](SPLASH.md#cloud-checks).

### Slow storage in 2.13.8

Loading local themes before scheduling a settings migration avoids queuing the session read behind a write. Reusing the Home cache result once per load avoids a second read and three repeated cleanup operations. Tests checked expiry and account and server separation.

The following medians cover 30 alternating launches on Canvas 2D with 60 ms per server request. The [earlier 2.13.8 build](https://github.com/vbasilcowich/luna-webos-mixfin/tree/0e8030eded665a30014fe2004a708955242030ec) predates the startup WebGL retry. Only the launch HTML and source reference changed in the final extracted files. Serial DB8 operations simulate contention.

| DB8 and settings | 2.13.7 (s) | Earlier 2.13.8 (s) |
| --- | ---: | ---: |
| 1,150 ms, migration pending | 10.673 | 7.819 |
| 1,150 ms, migrated | 7.908 | 7.792 |
| 250 ms serial, migrated | 6.674 | 6.205 |
| 150 ms, migrated | 1.930 | 1.922 |
| 150 ms, migration pending | 2.108 | 1.953 |

The largest difference occurred with slow storage and a pending migration. At 150 ms with migrated settings the difference was smaller than run-to-run variation. [Repeat the slow-storage tests](../../LUNA.md#slow-storage-and-settings-migration).

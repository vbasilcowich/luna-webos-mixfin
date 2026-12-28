# Mixfin loading screen

[Español](CARGA.es.md) · [Startup recovery](STARTUP.md) · [Timing results](STARTUP-TIMES.md)

![Native Mixfin loading screen](../../assets/mixfin/splash.png)

## From the launcher to Home

1. From [2.13.7](https://github.com/vbasilcowich/luna-webos-mixfin/tree/adbc456d5482fac46f2730eae4e10459c7f04b6e), webOS can show a 1920 × 1080 RGB PNG through [splashBackground](https://webostv.developer.lge.com/develop/references/appinfo-json#splashbackground). The operating system controls the start and duration of this stage.
2. Both HTML entry points draw the same [vector artwork](../../assets/mixfin/splash.svg) before the first script. Three violet, blue and cyan dots use opacity and transforms. They stay still with reduced motion. The artwork needs no network, fonts or plugins.
3. The [first-screen hook](../../integration/moonfin/firstScreen.js) waits for the active screen to draw. Home signals initial readiness. Login, PIN, profiles and setup can appear independently. Errors and exit dialogs take priority. If startup fails and the app offers a retry, press OK.

The dots indicate activity. They have no minimum duration, percentage or remote input handler. The OS may still show black before handing control to Mixfin. A busy TV may pause animation while parsing scripts.

## Cloud checks

The [integration check](../../scripts/mixfin-splash-check.mjs) delays the first script, login module, user request and rows independently. It checks animation, reduced motion, removal and Down/Up navigation. An early implementation removed the overlay as soon as Home mounted. Waiting for the readiness signal and a draw lets Home render first. [Empty rows](STARTUP-TIMES.md#first-press) can still delay focus.

| Saved profile and device ID, Canvas 2D | Three runs in seconds | Median |
| --- | --- | ---: |
| 2.13.6 | 1.755 / 2.217 / 2.152 | 2.152 |
| 2.13.7 | 1.886 / 1.990 / 2.462 | 1.990 |
| 2.13.7 under load | 8.034 / 7.319 / 7.145 | 7.319 |

The simulated Jellyfin server had no games plugin. Normal runs used 150 ms per DB8 operation and 60 ms per server request. Under load these became 250 and 1,000 ms with 4× CPU slowdown. Three runs cannot establish a speed change from animation. Separate 2.13.7 samples took 2.674 s with software WebGL, 2.375 s without a saved device ID and 3.406 s with blocked game discovery.

Version 2.13.7 passed 1,647 client tests and 261 interface checks. Tests included PIN access, login, the screensaver, setup, retry, track requests and simulated updates from 2.13.4 and 2.13.6. For the later recovery change see [Alpha 5](STARTUP.md#recovery-in-alpha-5).

The LG CX owner saw the loading screen in 2.13.8. The report does not separate the native image from the HTML frame. On a repeat run record the logo, first moving dots, first selectable row and any intervening black frame separately.

# Comparación de la batería general

[English](RESULTS.md)

Mismo entorno de Cloud, Node 24.22.3 y dependencias bloqueadas por Litefin. Se ejecutó `node --test --test-timeout=5000 --test-force-exit tests/*.test.js`. Los tiempos de espera cuentan como cancelaciones. Los resultados dependen del entorno de simulación. El límite de 5 s es una medida de diagnóstico.

| Código | Total | Correctas | Fallos | Canceladas |
| --- | ---: | ---: | ---: | ---: |
| Litefin 4393e0c7 | 1574 | 1540 | 18 | 16 |
| Mixfin 85e03a76 | 1578 | 1544 | 18 | 16 |
| Mixfin 46eafdd9 | 1582 | 1548 | 18 | 16 |

Coinciden las 34 ubicaciones de fallos y cancelaciones en las tres ejecuciones. Las ocho pruebas adicionales respecto a Litefin pasaron. Esta comparación usa el mismo límite de tiempo en las tres versiones. No permite descartar fallos en el hardware ni identificar por sí sola la causa de cada incidencia.

En la revisión 46eafdd9 pasaron las 153 pruebas específicas y las 261 comprobaciones de la interfaz integrada. Consulta el [informe de las siete fases](../mixfin/README.md) y el [procedimiento](../../LUNA.md).

## Incidencias comunes por archivo y línea

Ubicaciones comunicadas por Node. Las de línea 1 incluyen fallos a nivel de archivo. Revisar especialmente la gestión de sesión, búsquedas, ventanas de vídeo y temporizadores en webOS antes de considerar estable el paquete.

- `tests/AspectRatioMenu.test.js:184:1`
- `tests/AspectRatioMenu.test.js:330:1`
- `tests/AspectRatioMenu.test.js:453:1`
- `tests/DirectPlaySeekVerification.test.js:1:1`
- `tests/HtmlVideoPlayerLifecycle.test.js:110:1`
- `tests/HtmlVideoPlayerLifecycle.test.js:135:1`
- `tests/HtmlVideoPlayerLifecycle.test.js:149:1`
- `tests/HtmlVideoPlayerReviewFixes.test.js:200:1`
- `tests/PlayerPageQueueFollowupsStartAfterStop.test.js:143:1`
- `tests/PluginManagerDeferredDependency.test.js:128:1`
- `tests/PluginManagerDeferredDependency.test.js:60:1`
- `tests/PluginManagerDeferredDependency.test.js:83:1`
- `tests/TizenAVPlayerAudioTrackSeek.test.js:115:1`
- `tests/TizenAVPlayerAudioTrackSeek.test.js:52:1`
- `tests/TizenAVPlayerStateSerialization.test.js:1:1`
- `tests/TizenEarlySeekStateGuard.test.js:1:1`
- `tests/WebOSPlayerFollowups.test.js:256:1`
- `tests/WebOSPlayerFollowups.test.js:276:1`
- `tests/WebOSPlayerFollowups.test.js:325:1`
- `tests/WebOSPlayerFollowups.test.js:392:1`
- `tests/WebOSPlayerFollowups.test.js:457:1`
- `tests/WebOSPlayerFollowups.test.js:482:1`
- `tests/WebOSPlayerFollowups.test.js:522:1`
- `tests/WebOSPlayerFollowups.test.js:568:1`
- `tests/WebOSPlayerFollowups.test.js:589:1`
- `tests/WebOSPlayerFollowups.test.js:624:1`
- `tests/WebOSPlayerSessionLifecycle.test.js:165:1`
- `tests/WebOSPlayerSessionLifecycle.test.js:200:1`
- `tests/WebOSPlayerSessionLifecycle.test.js:267:1`
- `tests/XRayPlugin.test.js:249:1`
- `tests/XRayPlugin.test.js:269:1`
- `tests/XRayPlugin.test.js:304:1`
- `tests/XRayPlugin.test.js:317:1`
- `tests/XRayPlugin.test.js:348:1`

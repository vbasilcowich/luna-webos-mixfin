# Comparación de la batería general

Mismo entorno de Cloud, Node 24.22.3 y dependencias bloqueadas por Litefin. Se ejecutó `node --test --test-timeout=5000 --test-force-exit tests/*.test.js`. Los tiempos de espera cuentan como cancelaciones. Los resultados dependen del entorno de simulación. El límite de 5 s es una medida de diagnóstico.

| Código | Total | Correctas | Fallos | Canceladas |
| --- | ---: | ---: | ---: | ---: |
| Litefin 4393e0c7 | 1574 | 1540 | 18 | 16 |
| Luna CX | 1576 | 1542 | 18 | 16 |

La lista ordenada de nombres y el conjunto de ubicaciones de las 34 incidencias coinciden. Las dos pruebas nuevas pasaron. Esta comparación se hizo antes de eliminar una importación sin uso y reubicar un comentario. Tras esos dos cambios se repitieron ESLint, las 128 pruebas específicas y los tres recorridos de navegador sobre el IPK final. En una pasada concurrente con la compilación, la base solo informó de 1546 pruebas, por lo que se repitió por separado. Con límite de 20 s la base registró 18 fallos y 15 cancelaciones.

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

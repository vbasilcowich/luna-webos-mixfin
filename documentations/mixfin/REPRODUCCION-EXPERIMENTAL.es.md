# Reproducción experimental en webOS

[English](EXPERIMENTAL-PLAYBACK.md) · [Guía de Alpha 5](PRUEBAS-LG.es.md) · [Pruebas para beta](BETA.es.md)

La referencia [89e97309](https://github.com/vbasilcowich/luna-webos-mixfin/commit/89e9730925fc69720b16f523b3b246967c80e783) guarda el estado anterior sin modificar ningún archivo. La corrección de las fichas está en [main](https://github.com/vbasilcowich/luna-webos-mixfin/commit/0047c4b1786440d0c8ba00ae5e157f73b4478948) y [en la rama experimental](https://github.com/vbasilcowich/luna-webos-mixfin/commit/3eb009266073eb07fe54f20191d1c767fc16a710). El resto de los cambios descritos aquí se limita a `experimental/webos-playback`.

## Diagnóstico de los 34 resultados pendientes

Los 12 archivos afectados proceden de Litefin. Se reprodujeron los 18 fallos y las 16 cancelaciones con Node 24.22.3 antes de editar el código. Los cambios conservan los límites de tiempo y las comprobaciones anteriores.

| Resultado original | Causa | Corrección |
| --- | --- | --- |
| 15 cancelaciones en webOS y HTML5 | El reloj de prueba estaba detenido al esperar el fotograma de liberación de la superficie de vídeo. Sin animación en Node, el temporizador de 32 ms tampoco podía avanzar. | Se avanza el reloj simulado 32 ms al parar. Se conservan las pruebas de búsqueda, pausa, búfer, ventana de vídeo y reanudación. |
| 1 cancelación al reiniciar dos veces | La prueba esperaba el inicio de la tercera sesión antes de responder a la parada de la primera. El controlador espera todas las paradas pendientes. | Se comprueba que la tercera sigue esperando, se responde a la primera y se comprueba que solo se anuncia la tercera. |
| 2 fallos de carga interrumpida | La prueba escuchaba el rechazo de la carga después de esperar la parada. Para entonces Node ya había registrado el rechazo sin gestionar. | Se comprueba el rechazo esperado desde antes de llamar a la parada. Se mantienen las aserciones de aislamiento del siguiente vídeo. |
| 8 fallos de simulación | El gestor de foco intenta registrar eventos del documento. Los dobles de prueba carecían de esos métodos. Tres archivos ni siquiera podían cargarse. | Se completa el documento simulado y se importa el reproductor antes de registrar las pruebas de saltos de Tizen. No se modifica el reproductor de Samsung. |
| 8 fallos de complementos | Faltaba el registro de X-Ray en el detector aunque el panel seguía instalado. | Se recupera la consulta autenticada a `/XRay/Info` para usuarios normales y la comprobación de nombre y estado para administradores. Se comprueban también la ausencia del complemento, errores transitorios y el límite de reintentos. |

## Cuando se solapan dos reproducciones

La investigación reveló otro problema en el código de ejecución. Al parar un vídeo, webOS y HTML5 separan y vuelven a insertar el elemento de vídeo y esperan un fotograma. Durante esa espera ya podía comenzar la siguiente reproducción. Al regresar, la parada anterior podía borrar la fuente y el estado nuevos, o retirar el elemento que utilizaba el nuevo audio. El controlador también podía enviar una notificación tardía de parada.

Ahora se libera el estado anterior antes de ceder el control. Se mantiene la espera del fotograma con su límite de 32 ms. El controlador comprueba si otra solicitud lo ha relevado antes de publicar la parada. Siete pruebas adicionales fallaron antes de este cambio y pasaron después. Incluyen vídeo seguido de vídeo, audio normalizado seguido de vídeo, vídeo seguido de audio normalizado y una parada lenta del reproductor subyacente.

No se cambiaron los perfiles, la selección de pistas, los códecs, la negociación, el passthrough ni el cálculo de ganancia. Las pruebas con audio normalizado comprueban qué sesión conserva su elemento multimedia.

## Reproducción de las pruebas

Desde esta rama, con las dependencias instaladas, se pueden ejecutar las siguientes comprobaciones. Los pasos para compilar y probar el IPK extraído se detallan en [LUNA.md](../../LUNA.md).

```bash
node --test --test-timeout=5000 tests/{AspectRatioMenu,DirectPlaySeekVerification,HtmlVideoPlayerLifecycle,HtmlVideoPlayerReviewFixes,PlayerPageQueueFollowupsStartAfterStop,PlayerPlayRequestToken,PluginManagerDeferredDependency,TizenAVPlayerAudioTrackSeek,TizenAVPlayerStateSerialization,TizenEarlySeekStateGuard,WebOSPlayerFollowups,WebOSPlayerSessionLifecycle,XRayPlugin}.test.js
npm test
node scripts/mixfin-details-check.mjs
```

## Resultado en la nube

| Comprobación | Resultado |
| --- | --- |
| `main` en 0047c4b1 con límite de 5 s por prueba y salida forzada | 1548 de 1582 correctas. Los mismos 18 fallos y 16 cancelaciones de la referencia. |
| Experimental en 3eb00926 con el mismo límite | 1609 de 1609 correctas. |
| Experimental con `npm test` sin límites añadidos ni salida forzada | 1609 de 1609 correctas, sin omisiones ni cancelaciones. |
| Pruebas específicas en la experimental | 136 de 136 correctas. |
| Interfaz común | 261 de 261 comprobaciones correctas, además de la prueba de fichas de Mixfin. |
| Paquetes extraídos | Se verificaron el manifiesto, los avisos, la revisión de origen y los recursos. Se analizaron 133 scripts de interfaz como ES5 y 59 de la aplicación como ES2018 en cada paquete. |

El total aumentó al poder cargar tres archivos de pruebas que fallaban al importarse y al añadir siete casos de reproducción solapada. Los resultados de la interfaz se contabilizan aparte. El controlador de sesión es compartido con otros reproductores. La prueba automatizada no cubre los equipos físicos de otras plataformas.

### Fichas y reproducción

En Chromium 156 a 1920 × 1080 con WebGL por software y servidor simulado, la película y el episodio recibieron los mismos dos marcadores. Las dos compilaciones ocultaron la pestaña en la película, la conservaron en el episodio y mostraron la lista de episodios en la serie. Las pruebas de módulos cubren también los extras, el ajuste para ocultar capítulos, los audiolibros y las diez vistas previas de diseño. Se mantienen los marcadores originales para el reproductor.

Arriba se compara la misma película antes y después del ajuste. Abajo se muestran el episodio y la serie. Las capturas nuevas proceden de `main`. El directorio de interfaz empaquetado es idéntico en ambas ramas. Imágenes de ejemplo bajo [CC BY-SA 4.0](../../licenses/Jellyfin-UX-CC-BY-SA-4.0.txt), con elementos de Mixfin, Moonfin, Litefin y Jellyfin UX.

![Película antes y después, episodio y serie](Fichas-capitulos.jpg)

En el IPK experimental, el vídeo sintético MP4 H.264/AAC avanzó más de un segundo mediante una solicitud directa. Con el mando simulado se eligieron el audio 2, etiquetado como DTS-HD, y el subtítulo 3, SRT en español. Se verificaron esos índices en la solicitud de reproducción y la petición estática del MKV. Esta última comprobación solo prueba la selección y la solicitud, sin decodificar un archivo DTS-HD. La vuelta a la ficha, la biblioteca y los ajustes de Litefin también funcionó en el simulador.

### Paquetes de prueba

Ambos IPK usan `io.github.vbasilcowich.luna` 2.13.0. Son alternativas para la misma instalación de Mixfin. El televisor podría rechazar una actualización con el mismo número de versión. Litefin mantiene otro identificador.

| Revisión | SHA-256 |
| --- | --- |
| main 0047c4b1 | `d64e37efca6c8e19adc47a90c0905d4104bb5895f1f22f536929ce9e5402597a` |
| experimental 3eb00926 | `a3e97f831390cbeebc553209723d83e37e64fa424830e902eea3d4d3592982a8` |

## Validación física pendiente

En una LG real conviene probar Atrás mientras carga un título, varios cambios rápidos de episodio, un salto hacia atrás en Direct Play y pausa seguida de reanudación. Revisar también el panel de sesiones de Jellyfin, una pista de audio alternativa y los subtítulos. La reproducción sintética y las simulaciones no acreditan el funcionamiento del decodificador de webOS 5, DTS Restore Plus, HDMI/eARC ni la salida efectiva de DTS, DTS-HD MA, DD+ o TrueHD en la barra.

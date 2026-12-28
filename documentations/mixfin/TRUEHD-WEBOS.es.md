# Dolby TrueHD en webOS 5

[English](TRUEHD-WEBOS.md) · [Guía de Alpha 5](PRUEBAS-LG.es.md) · [Pruebas para beta](BETA.es.md)

Investigación local en `experimental/webos-playback`. Equipo de referencia LG OLED55CX6LA con firmware 04.63.25, DTS Restore Plus y Hisense AX5140Q conectada por eARC. Sin acceso a ese equipo ni a un servidor personal.

## Qué explica la conversión

El mensaje anterior «Device supports: No» procedía de una constante del perfil de Litefin. Mixfin no había interrogado a la barra. En automático, el perfil omite TrueHD, limita los canales y añade una condición que impide copiar TrueHD. Si se pide esa pista, el reproductor puede descartar Direct Play y solicitar al servidor que seleccione la pista y conserve el vídeo cuando sea posible. El perfil HLS propone formatos compatibles según preferencias y detección. La alternativa de preferir audio directo también puede elegir otra pista ya presente en el archivo si no se ha seleccionado una explícitamente.

En John Wick 3 se observó una conversión TrueHD/Atmos 7.1 a AC-3 5.1. Es compatible con esa negociación. Falta la petición de aquella sesión, la pista seleccionada, el motivo que devolvió Jellyfin y el registro de conversión para atribuirla a un factor concreto. Influyen también los límites de canales o bitrate, el contenedor, el vídeo, el modo de reproducción y los subtítulos que exijan quemado. La conversión de esa pista a AC-3 pierde el flujo TrueHD original.

La [tabla de LG para aplicaciones webOS 5](https://webostv.developer.lge.com/develop/specifications/video-audio-50) enumera Dolby Digital y Dolby Digital Plus en MKV y en su apartado UHD. No enumera TrueHD. No encontré una interfaz fiable en el cliente que confirme el transporte de ese flujo desde una aplicación interna hasta el receptor. El soporte de eARC, el de una entrada HDMI externa, la decodificación local y la salida de una app interna son capacidades diferentes. DTS Restore Plus tampoco acredita TrueHD. No se ha demostrado una avería ni una incompatibilidad absoluta del televisor o de la AX5140Q.

## Actualización después de Alpha 2

En una segunda sesión con Jellyfin 10.11.6, el panel indicó **Reproducción directa** y el envío del archivo sin modificaciones. No apareció una nueva conversión de FFmpeg asociada a esa reproducción. El intento anterior que convirtió TrueHD a AC-3 corresponde a otra sesión. El usuario informó de la selección de TrueHD 7.1 con la opción manual y del indicador Dolby Atmos en la barra.

Son tres observaciones distintas. Direct Play puede entregar un MKV con varias pistas. El cliente aún debe seleccionar la correcta y webOS decide qué enviar por eARC. El indicador Atmos también puede aparecer con DD+. Falta comprobar la pista nativa efectiva y el formato de entrada del receptor durante el mismo intervalo. La observación es compatible con TrueHD Atmos y tampoco permite atribuir el resultado a un cambio concreto de Mixfin.

### Cómo identificar la compilación

En las versiones publicadas hasta Alpha 3, el cliente de la interfaz se anuncia como `Mixfin for webOS` y el reproductor integrado como `Litefin`. Al reproducir con los IPK publicados en Chromium, el reproductor declaró 2.13.0 en Alpha 1 y 2.13.1 en Alpha 2. La interfaz declaró la versión de su propio paquete, 3.2.0, en ambas simulaciones. No se reprodujo el número de la ficha inactiva observada en Jellyfin. Una ficha inactiva del mismo televisor no identifica la sesión activa. La señalada como `Litefin 2.13.0` es compatible con el reproductor de Alpha 1 o con otro cliente de esa versión. No se puede atribuir a Alpha 2 sin más datos. Comprueba el ID de la app y la versión local junto con la ficha que avanza durante la reproducción. En Alpha 4, la interfaz y el reproductor se presentan como `Mixfin for webOS 2.13.3`. Se comprobó el nombre y la versión en las peticiones a un servidor simulado. Este cambio de identificación no acredita el formato recibido por eARC.

### Full-rate en CX

En [DTS Enabler 2.121.6](https://github.com/josippapez/dts_restore_plus/blob/webos25-2.121.6/webos25/app/service/lib/hd44.js#L19-L33) el marcador HBR indica que se solicitó Full-rate. El [script de arranque](https://github.com/josippapez/dts_restore_plus/blob/webos25-2.121.6/webos25/restore/init_4.4.sh#L435-L464) distingue la carga del módulo, la prioridad de la ruta TrueHD y la aceptación de los parámetros. Ninguno de estos pasos mide el formato recibido por la barra. La [prueba de otra CX](https://github.com/josippapez/dts_restore_plus/issues/86#issuecomment-7889276042) se hizo con 04.64.00 y Denon. La combinación CX 04.63.25 y AX5140Q sigue sin validación de seguridad ni de salida. Mixfin no comprueba marcadores, carga módulos ni cambia el televisor.

## Correcciones en la rama experimental posteriores a Alpha 2

- Para una nueva petición de un MKV con TrueHD o MLP habilitado manualmente, una URL de conversión anterior ya no descarta el archivo original. El menú sigue reflejando la conversión de la sesión en curso. La precarga revisa la versión seleccionada del archivo y reconoce varios motivos de conversión aunque el de audio figure en segundo lugar.
- Un reintento de la misma selección conserva la recuperación. Cambiar de versión del archivo, pista o preferencia TrueHD permite negociar de nuevo. Se mantienen los índices pedidos, la posición y los límites explícitos de canales.
- En webOS nativo la excepción de ocho canales se aplica por códec a los flujos originales admitidos de TrueHD/MLP y DTS. AAC y AC-3 mantienen el límite automático del dispositivo. DD+ conserva su tratamiento independiente. HLS sigue sin anunciar TrueHD.

## Comportamiento que se conserva de Alpha 2

- El ajuste de TrueHD explica la política automática y muestra el resultado de `canPlayType` para la entrada MP4 `mlpa`. Incluso `probably` es un indicio sobre el contenedor. No certifica MKV, Atmos ni la salida HDMI. La información del dispositivo muestra soporte desconocido y el menú distingue una prueba directa de una conversión.
- La política automática sigue sin anunciar TrueHD. Se conserva la opción manual existente para ensayos con vídeo progresivo nativo. Ninguna prueba la activa en una TV. El perfil y la petición final impiden que los modos genéricos añadan TrueHD a HLS, HTML5 o a los destinos de conversión. Una selección manual no elimina el límite explícito de canales. Los modos globales que obligan a reproducir directamente pueden impedir una alternativa en el servidor y conviene dejarlos desactivados.
- Se descarta la negociación precargada al cambiar el reproductor, el ajuste TrueHD, DTS o DD+, los canales, el códec de conversión o el remux de MKV. La ruta normal usa el reproductor de Litefin. El paquete independiente con servicio Starfish puede convertir localmente a AC-3 y no demuestra passthrough.
- Las pistas TrueHD y MLP siguen el mismo criterio de selección. Si una lista nativa incompleta impide identificar la pista solicitada, la app deja de asumir que la pista restante es la correcta y solicita una conversión de audio con copia de vídeo permitida. El reintento es limitado, conserva posición, audio y subtítulos y no penaliza a todos los MKV. Si hay una sola salida ya seleccionada por el servidor, no se vuelven a aplicar los índices del original. Una lista totalmente vacía con la pista predeterminada en modo manual sigue siendo inconcluyente. La app no puede medir el sonido que sale de la barra.
- La línea de diagnóstico `[webOS audio]` sustituye al registro de la URL de conversión en esa decisión. Incluye índice, códec y canales de entrada, backend, modo, ajuste, audio informado por el servidor, candidatos de la petición y motivos disponibles. `unknown` significa que falta ese dato. Los candidatos y el valor `original` describen la entrega al cliente. No son mediciones de la barra. No compartas registros íntegros, URL con parámetros, identificadores privados ni tokens.

## Prueba de reproducción con la 2.13.8

En la [prueba en la LG CX](TIEMPO-ARRANQUE.es.md#resultado-en-la-lg-cx), el usuario indicó que Dolby Vision y Dolby Atmos funcionaron correctamente, sin retraso perceptible. No se registraron el título, la pista seleccionada, la decisión de reproducción de Jellyfin ni el formato de entrada de la Hisense AX5140Q para esta prueba. Atmos puede viajar tanto en Dolby TrueHD como en Dolby Digital Plus. El formato recibido por eARC y el paso directo de TrueHD sin pérdidas siguen sin confirmarse.

## Cómo contrastarlo en el equipo

Cuando decidas probar una compilación experimental, usa un archivo local de tu biblioteca con pistas identificadas de antemano. Mantén iguales los ajustes de TV y barra. Para cada prueba anota el índice, idioma, códec y canales reales del archivo. Empieza con volumen bajo. Detén la prueba ante ruido o silencio.

1. En Mixfin usa el reproductor webOS nativo, modo automático y subtítulos desactivados. Anota cualquier límite de canales, calidad, conversión forzada o remux. Reproduce el mismo pasaje con AAC o AC-3 y después con DD+. Verifica sonido, idioma, avance y reanudación.
2. Selecciona explícitamente TrueHD 7.1 en automático. Abre el panel de actividad de Jellyfin y anota por separado vídeo, audio y motivos como `AudioCodecNotSupported` o `AudioChannelsNotSupported`. Cuando haya FFmpeg, comprueba el mapeo de pistas, si se copia vídeo y si hay un codificador AC-3 o E-AC-3. Distingue elegir una pista AC-3 ya presente de convertir la TrueHD.
3. Si la opción manual de **la app** ya está activa, registra primero el resultado sin cambiar ajustes. Si haces una comparación voluntaria, anota la configuración inicial para restaurarla al terminar. Usa el mismo archivo progresivo. No fuerces Direct Play global. Anota si hay señal, silencio, cambio de idioma o un único reinicio. Si Jellyfin entrega el original pero hay silencio, la causa puede estar después del servidor. Si un equipo externo funciona por HDMI, esa comparación solo valida su propia ruta.
4. Si la barra ofrece información de entrada, anota el formato exacto durante el mismo intervalo. «Atmos» puede corresponder a DD+ con Atmos. Direct Play, ausencia de FFmpeg o audio audible tampoco confirman TrueHD. Si la barra no identifica el formato, deja la salida como desconocida.
5. Repite con DTS, DTS-HD, DD+, AAC y FLAC. Compara pistas del mismo idioma, cambia de pista durante reproducción y activa SRT externo. Comprueba después subtítulos gráficos que puedan forzar conversión. No atribuyas DTS-HD MA a la salida sin evidencia independiente. Comprueba volver con el mando y reanudar sin cambios de pista.

## Validación reproducible

En la rama experimental, `node --test --test-concurrency=1 tests/*.test.js` pasó 1.629 pruebas, sin fallos ni cancelaciones. Cuatro casos nuevos cubren la petición posterior a una conversión, el reintento de la misma película, la precarga con varias versiones y los límites por códec. Las pruebas nuevas cubren respuestas de la sonda, perfiles y peticiones PlaybackInfo, cambios de ajustes con precarga, HLS, límites de canales, pista ausente, DD+ del mismo idioma, reintento limitado, selección de subtítulos, etiquetas y datos de diagnóstico ficticios. El perfil conserva candidatos DTS y DTS-HD bajo su propia configuración. Se probaron rutas lógicas de audio en Node, sin medir decodificación ni transporte físico.

En una comparación anterior de main, con un límite de 5 segundos por prueba y salida forzada, pasaron 1.553 de 1.587. Coinciden los 18 fallos y 16 cancelaciones previos. Los cambios de audio de este informe están solo en experimental. Véase también [persistencia y actualización](PERSISTENCIA.es.md).

### Petición de la aplicación compilada

Compilaron el reproductor Normal y la interfaz webOS Legacy. En Chromium, con un agente de usuario de webOS 5 y todas las solicitudes interceptadas, se pidió el índice 2 de un MKV ficticio con TrueHD de ocho canales y subtítulos desactivados. En automático, PlaybackInfo llegó sin perfiles Direct Play. Con la detección propia de Chromium se ofrecieron AAC y MP3 para HLS. Repitiendo con la sonda de AC-3 positiva y la de DD+ negativa, apareció AC-3 con un máximo de seis canales entre las opciones de HLS. El límite es un máximo, no el resultado de una conversión. El servidor de prueba no entrega ningún archivo TrueHD. En automático se inspecciona la petición. Con `--truehd-direct` se simula la preferencia manual, se verifica que Jellyfin recibe el índice 2, que se ofrece TrueHD dentro de MKV y que la respuesta simulada de Direct Play da lugar a una petición de `stream.mkv` con `Static=true`. No se decodifica audio TrueHD.

Para repetirlo apunta `LUNA_ROOT` a una copia local de la aplicación integrada. Ejecuta cada comando por separado.

```sh
node scripts/luna-smoke.mjs --shell --truehd
node scripts/luna-smoke.mjs --shell --truehd-direct
node scripts/luna-smoke.mjs --shell --truehd --ac3-probe
node scripts/luna-smoke.mjs --shell --aac
node scripts/luna-smoke.mjs --shell --tracks
```

También pasaron la reproducción de un vídeo de prueba H.264/AAC con avance de tiempo, la petición estática con selección de pista etiquetada DTS-HD y subtítulo SRT, la vuelta a la ficha y la apertura de los ajustes del reproductor con el nuevo texto. La segunda prueba solo valida índices y URL de reproducción, sin muestras de audio DTS-HD. La búsqueda pública simulada guardó únicamente dirección, nombre, tipo y fecha sin crear un perfil activo. Estas comprobaciones se hicieron desde los archivos compilados, sin instalar ni distribuir un IPK.

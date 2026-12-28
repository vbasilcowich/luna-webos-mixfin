# Dolby TrueHD en webOS 5

Investigación local en `experimental/webos-playback`. Equipo de referencia LG OLED55CX6LA con firmware 04.63.25, DTS Restore Plus y Hisense AX5140Q conectada por eARC. Sin acceso a ese equipo ni a un servidor personal.

## Qué explica la conversión

El mensaje anterior «Device supports: No» procedía de una constante del perfil de Litefin. Mixfin no había interrogado a la barra. En automático, el perfil omite TrueHD, limita los canales y añade una condición que impide copiar TrueHD. Si se pide esa pista, el reproductor puede descartar Direct Play y solicitar al servidor que seleccione la pista y conserve el vídeo cuando sea posible. El perfil HLS propone formatos compatibles según preferencias y detección. La alternativa de preferir audio directo también puede elegir otra pista ya presente en el archivo si no se ha seleccionado una explícitamente.

En John Wick 3 se observó una conversión TrueHD/Atmos 7.1 a AC-3 5.1. Es compatible con esa negociación. Falta la petición de aquella sesión, la pista seleccionada, el motivo que devolvió Jellyfin y el registro de conversión para atribuirla a un factor concreto. Influyen también los límites de canales o bitrate, el contenedor, el vídeo, el modo de reproducción y los subtítulos que exijan quemado. La conversión de esa pista a AC-3 pierde el flujo TrueHD original.

La [tabla de LG para aplicaciones webOS 5](https://webostv.developer.lge.com/develop/specifications/video-audio-50) enumera Dolby Digital y Dolby Digital Plus en MKV y en su apartado UHD. No enumera TrueHD. No encontré una interfaz fiable en el cliente que confirme el transporte de ese flujo desde una aplicación interna hasta el receptor. El soporte de eARC, el de una entrada HDMI externa, la decodificación local y la salida de una app interna son capacidades diferentes. DTS Restore Plus tampoco acredita TrueHD. No se ha demostrado una avería ni una incompatibilidad absoluta del televisor o de la AX5140Q.

## Correcciones en la rama experimental

- El ajuste de TrueHD explica la política automática y muestra el resultado de `canPlayType` para la entrada MP4 `mlpa`. Incluso `probably` es un indicio sobre el contenedor. No certifica MKV, Atmos ni la salida HDMI. La información del dispositivo muestra soporte desconocido y el menú distingue una prueba directa de una conversión.
- La política automática sigue sin anunciar TrueHD. Se conserva la opción manual existente para ensayos con vídeo progresivo nativo. Ninguna prueba la activa en una TV. El perfil y la petición final impiden que los modos genéricos añadan TrueHD a HLS, HTML5 o a los destinos de conversión. Una selección manual no elimina el límite explícito de canales. Los modos globales que obligan a reproducir directamente pueden impedir una alternativa en el servidor y conviene dejarlos desactivados.
- Se descarta la negociación precargada al cambiar el reproductor, el ajuste TrueHD, DTS o DD+, los canales, el códec de conversión o el remux de MKV. La ruta normal usa el reproductor de Litefin. El paquete independiente con servicio Starfish puede convertir localmente a AC-3 y no demuestra passthrough.
- Las pistas TrueHD y MLP siguen el mismo criterio de selección. Si una lista nativa incompleta impide identificar la pista solicitada, la app deja de asumir que la pista restante es la correcta y solicita una conversión de audio con copia de vídeo permitida. El reintento es limitado, conserva posición, audio y subtítulos y no penaliza a todos los MKV. Si hay una sola salida ya seleccionada por el servidor, no se vuelven a aplicar los índices del original. Una lista totalmente vacía con la pista predeterminada en modo manual sigue siendo inconcluyente. La app no puede medir el sonido que sale de la barra.
- La línea de diagnóstico `[webOS audio]` sustituye al registro de la URL de conversión en esa decisión. Incluye índice, códec y canales de entrada, backend, modo, ajuste, audio informado por el servidor, candidatos de la petición y motivos disponibles. `unknown` significa que falta ese dato. Los candidatos y el valor `original` describen la entrega al cliente. No son mediciones de la barra. No compartas registros íntegros, URL con parámetros, identificadores privados ni tokens.

## Cómo contrastarlo en el equipo

Cuando decidas probar una compilación experimental, usa un archivo local de tu biblioteca con pistas identificadas de antemano. Mantén iguales los ajustes de TV y barra. Para cada prueba anota el índice, idioma, códec y canales reales del archivo. Empieza con volumen bajo. Detén la prueba ante ruido o silencio.

1. En Mixfin usa el reproductor webOS nativo, modo automático y subtítulos desactivados. Anota cualquier límite de canales, calidad, conversión forzada o remux. Reproduce el mismo pasaje con AAC o AC-3 y después con DD+. Verifica sonido, idioma, avance y reanudación.
2. Selecciona explícitamente TrueHD 7.1 en automático. Abre el panel de actividad de Jellyfin y anota por separado vídeo, audio y motivos como `AudioCodecNotSupported` o `AudioChannelsNotSupported`. Cuando haya FFmpeg, comprueba el mapeo de pistas, si se copia vídeo y si hay un codificador AC-3 o E-AC-3. Distingue elegir una pista AC-3 ya presente de convertir la TrueHD.
3. Solo si deseas ensayar la opción manual de **la app**, prueba el mismo archivo progresivo y vuelve después a Predeterminado. No fuerces Direct Play global. Anota si hay señal, silencio, cambio de idioma o un único reinicio. Si Jellyfin entrega el original pero hay silencio, la causa puede estar después del servidor. Si un equipo externo funciona por HDMI, esa comparación solo valida su propia ruta.
4. Si la barra ofrece información de entrada, anota el formato exacto durante el mismo intervalo. «Atmos» puede corresponder a DD+ con Atmos. Direct Play, ausencia de FFmpeg o audio audible tampoco confirman TrueHD. Si la barra no identifica el formato, deja la salida como desconocida.
5. Repite con DTS, DTS-HD, DD+, AAC y FLAC. Compara pistas del mismo idioma, cambia de pista durante reproducción y activa SRT externo. Comprueba después subtítulos gráficos que puedan forzar conversión. No atribuyas DTS-HD MA a la salida sin evidencia independiente. Comprueba volver con el mando y reanudar sin cambios de pista.

## Validación reproducible

`npm test` en experimental pasó 1.625 pruebas, sin fallos ni cancelaciones. Las pruebas nuevas cubren respuestas de la sonda, perfiles y peticiones PlaybackInfo, cambios de ajustes con precarga, HLS, límites de canales, pista ausente, DD+ del mismo idioma, reintento limitado, selección de subtítulos, etiquetas y datos de diagnóstico ficticios. El perfil conserva candidatos DTS y DTS-HD bajo su propia configuración. Se probaron rutas lógicas de audio en Node, sin medir decodificación ni transporte físico.

En main, con el mismo límite de 5 segundos por prueba y salida forzada de la referencia, pasaron 1.553 de 1.587. Coinciden los 18 fallos y 16 cancelaciones previos. Los cambios de audio de este informe están solo en experimental. Véase también [persistencia y actualización](PERSISTENCIA.es.md).

### Petición de la aplicación compilada

Compilaron el reproductor Normal y la interfaz webOS Legacy. En Chromium, con un agente de usuario de webOS 5 y todas las solicitudes interceptadas, se pidió el índice 2 de un MKV ficticio con TrueHD de ocho canales y subtítulos desactivados. En automático, PlaybackInfo llegó sin perfiles Direct Play. Con la detección propia de Chromium se ofrecieron AAC y MP3 para HLS. Repitiendo con la sonda de AC-3 positiva y la de DD+ negativa, apareció AC-3 con un máximo de seis canales entre las opciones de HLS. El límite es un máximo, no el resultado de una conversión. El servidor de prueba no entrega ningún archivo TrueHD. La prueba acaba al inspeccionar la petición.

Para repetirlo apunta `LUNA_ROOT` a una copia local de la aplicación integrada. Ejecuta cada comando por separado.

```sh
node scripts/luna-smoke.mjs --shell --truehd
node scripts/luna-smoke.mjs --shell --truehd --ac3-probe
node scripts/luna-smoke.mjs --shell --aac
node scripts/luna-smoke.mjs --shell --tracks
```

También pasaron la reproducción de un vídeo de prueba H.264/AAC con avance de tiempo, la petición estática con selección de pista etiquetada DTS-HD y subtítulo SRT, la vuelta a la ficha y la apertura de los ajustes del reproductor con el nuevo texto. La segunda prueba solo valida índices y URL de reproducción, sin muestras de audio DTS-HD. La búsqueda pública simulada guardó únicamente dirección, nombre, tipo y fecha sin crear un perfil activo. Estas comprobaciones se hicieron desde los archivos compilados, sin instalar ni distribuir un IPK.

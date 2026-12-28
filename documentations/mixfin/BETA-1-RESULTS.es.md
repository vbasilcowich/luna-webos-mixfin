# Mixfin 2.13.9 · Preparación de Beta 1

[English](BETA-1-RESULTS.md) · [Pruebas en la LG](BETA.es.md) · [Comandos](../../LUNA.md#beta-1-regression-checks) · [Fuentes del IPK](https://github.com/vbasilcowich/luna-webos-mixfin/tree/26ffa5b960ddd663926e7ddd7ed65ec197b1649f)

**Lista para probar la actualización en una LG.** La descarga pública sigue siendo Alpha 5. El propietario de la CX confirmó la pantalla de carga, un arranque inferior a 10 segundos y Dolby Vision y Atmos sin retraso perceptible en la 2.13.8. Los resultados de la 2.13.9 que siguen proceden de la nube. No se accedió a la TV, la barra ni el servidor doméstico.

| Paquete de prueba | Valor |
| --- | --- |
| Archivo | `Mixfin-2.13.9-experimental-webOS5.ipk` · 16.342.396 bytes |
| Aplicación | `io.github.vbasilcowich.luna` · Normal · `interface/index.html` |
| Fuentes | `26ffa5b960ddd663926e7ddd7ed65ec197b1649f` en `experimental/webos-playback` |
| SHA-256 | `cebeaab4a53e07d9e4c1ed44e5fcbfd192dc5bb437e49c1862c7818ac0b141a3` |

La suma identifica el archivo de prueba concreto. Los commits posteriores añaden pruebas y documentación. Otra compilación puede tener una suma distinta. Actualiza con el mismo gestor y cancela si propone borrar datos.

## Mando y arranque

Con Seguir viendo vacío y 1,2 segundos de retraso en los últimos títulos, una pulsación de ↓ en Alpha 5 seguía sin tener efecto visible a los 11.042 ms. En una ejecución, la prueba anterior envió nueve pulsaciones. El [cambio en Inicio](../../integration/moonfin/homeDown.js) conserva un movimiento pendiente hasta 2,5 segundos mientras llegan las filas. Otra tecla, el puntero, la pérdida de foco, una recarga o salir de Inicio lo cancelan. Tampoco se aplica si cambia la selección o aparece una pantalla que bloquea la navegación.

Cada ejecución usó un proceso nuevo de Chromium, un perfil simulado de webOS, un ID de dispositivo guardado y un servidor sin el complemento opcional de juegos. Los tiempos en milisegundos van desde la apertura del documento hasta el primer movimiento visible del foco. Excluyen el lanzador de la TV y el arranque del navegador. Se pulsó ↓ **una sola vez** y se comprobó el regreso con ↑. Las 12 mediciones quedaron por debajo de 10.000 ms.

| Escenario | Inicio visible | Movimiento del foco |
| --- | ---: | ---: |
| Canvas, ajustes guardados, DB8 150 ms, servidor 60 ms | 1.565 / 1.543 / 1.579 | 1.619 / 1.603 / 1.621 |
| WebGL, mismos retrasos | 2.257 | 2.414 |
| Canvas, DB8 1.150 ms, con migración de ajustes / ya migrados | 7.709 / 7.520 | 7.781 / 7.553 |
| Canvas, peticiones DB8 en serie de 250 ms | 5.923 | 5.960 |
| Canvas, DB8 250 ms, servidor 1.000 ms, CPU ralentizada 4× | 5.420 | 7.431 |
| Canvas, DB8 sin respuesta / solo responde a la comprobación inicial | 3.866 / 2.285 | 4.033 / 2.469 |
| Primera fila tardía, almacenamiento local, Canvas / WebGL | 955 / 1.347 | 2.106 / 2.255 |

En otras dos pruebas, ↓ seguido de ↑ conservó el foco en la navegación con ambos motores. En dos ejecuciones anteriores, la prueba envió dos veces ↓ mientras esperaba el fotograma y agotó el tiempo de espera al intentar volver con una sola ↑. Ambos escenarios de fallo de DB8 pasaron con una pulsación de ↓ y una de ↑ y también con dos de ↓ y dos de ↑. Ahora el programa de medición comprueba el foco sin enviar más teclas de forma predeterminada.

En ambos motores funcionó el recorrido completo con un mando simulado. ↓, → y OK abrieron el segundo título. OK reprodujo un vídeo real con AAC. Atrás dos veces volvió a Inicio y OK reabrió el mismo título. Una pulsación larga sobre Reproducir seguida de ↓ y OK solicitó la conversión a 2 Mbit/s y desactivó la copia de ambas pistas.

## Primer uso con un perfil lento

En una prueba del asistente apareció directamente Inicio. Al repetirla pasó. Al retrasar 4,4 segundos la respuesta de ajustes del servidor se reprodujo un problema. La app permite pasar a Inicio tras esperar tres segundos por el perfil. Mientras tanto, la migración local guardaba todas las opciones de diseño predeterminadas. Al reabrir, la app las interpretaba como respuestas y omitía indefinidamente el asistente.

El [cambio de ajustes](../../integration/setup-defaults.patch) mantiene en memoria las opciones de diseño implícitas hasta que se eligen expresamente. Se respetan las claves ya guardadas. La prueba de regresión fallaba antes de la corrección. Ahora comprueba tres aperturas con una barra lateral y un tema guardados. La primera llega a Inicio, la segunda ofrece las preguntas pendientes y la tercera respeta la decisión de omitirlas. No se pueden distinguir los valores predeterminados que ya se guardaron como elecciones en versiones anteriores. Quien se haya perdido el asistente puede repetirlo desde Ajustes sin borrar su cuenta.

## Reproducción en Jellyfin 10.11.6

Un contenedor aislado de Jellyfin sirvió archivos sintéticos al IPK extraído mediante un puente HTTP local. Se usaron Chromium con Canvas, una identificación de navegador webOS y una sesión temporal, sin red externa ni cuentas reales. La prueba abrió Inicio y entró en la ruta del reproductor con índices de pista explícitos. El tráfico WebSocket se simuló. En las 13 ejecuciones avanzó el vídeo, no se registraron errores de página ni multimedia y Atrás volvió a Inicio. Fueron pruebas cortas de negociación, respuestas HTTP e información de sesión.

| Entrada y acción | Método y comportamiento del servidor |
| --- | --- |
| MP4 H.264/AAC, reproducción normal y otra desde el segundo 12 | Direct Play en ambas. La pausa se mantuvo en 2,4 s, tras saltar a 20 s llegó a 22,4 s y al reanudar llegó a 13,5 s. |
| Mismo MP4, conversión forzada con AAC elegido | Transcodificación. Se deshabilitó la copia de vídeo y audio. FFmpeg utilizó `libx264` y `libfdk_aac`. |
| Mismo MP4, límite de 400.000 bit/s | Transcodificación. Conversión de vídeo y copia de audio. |
| MKV H.264, remux explícito con AAC | Direct Stream. FFmpeg copió ambas pistas. |
| Mismo MKV, pista alternativa AC-3 | Direct Stream. Copia de vídeo y conversión de audio a AAC. |
| Mismo MKV, AAC y SRT externo en español | Direct Play. El servidor seleccionó el subtítulo de índice 0 y entregó WebVTT con HTTP 200. |
| Cuatro MKV 5.1 con AC-3, E-AC-3, DTS básico o TrueHD en automático | Direct Stream con este perfil de navegador. Copia de vídeo y conversión de audio a AAC en los cuatro casos. |
| DTS básico y TrueHD con la opción manual correspondiente en el almacenamiento temporal del navegador | Direct Play del MKV original en ambos casos. Se conservaron los valores predeterminados de la aplicación. |

La prueba de conversión forzada reveló dos fallos. La [negociación de pistas](https://github.com/vbasilcowich/luna-webos-mixfin/commit/95f01028) podía sustituir la conversión solicitada por un remux y FFmpeg copiaba ambas pistas. Una vez corregido, la [detección del método](https://github.com/vbasilcowich/luna-webos-mixfin/commit/73e0f09f) aún deducía que hubo copia si coincidían los códecs de origen y destino. Mixfin respeta la desactivación de copia en la URL HLS cuando falta información concluyente de la sesión. La prueba final devolvió `Transcode` con ambas marcas de reproducción directa desactivadas. Otra prueba del paquete confirmó que forzar la conversión para un título no la deja activada.

Para repetir la comparación usa una biblioteca de prueba con patrones H.264 y tonos sintéticos. Prepara un MP4 de 65 segundos a 640×360 y 24 fps con AAC estéreo, un MKV de dos pistas con SRT externo y muestras 5.1 de 18 segundos sin metadatos de objetos. Elige las pistas de la tabla. Relaciona cada sesión activa con su propio registro de FFmpeg y comprueba por separado los codificadores de vídeo y audio. Mantén en privado las credenciales, URL y registros.

**Límites de las pruebas.** El avance del vídeo y la descarga de subtítulos no confirman audio audible, subtítulos visibles, HDR ni salida eARC. Las muestras carecían de metadatos Atmos, Dolby Vision y extensiones DTS-HD. La indicación Atmos de la barra por sí sola no distingue TrueHD de DD+. Quedan en la [lista de pruebas](BETA.es.md) la reproducción prolongada, la suspensión, el mando y la persistencia de sesión en la LG.

## Comprobaciones y precauciones

- **1.663 pruebas de cliente superadas** sin fallos, cancelaciones ni omisiones. **261 comprobaciones de interfaz superadas**. Dos pruebas sensibles a la carga ahora controlan el reloj. Las 11 pruebas afectadas pasaron diez veces seguidas. El análisis estático del código pasó.
- Pasaron las 23 ejecuciones finales de pruebas del paquete, incluidas las repeticiones de conversión, el asistente, la navegación, la recuperación de cuenta, los fallos gráficos y la selección de pistas. Prettier sigue señalando las mismas diferencias de formato en el script de compilación de la interfaz que ya existían en Alpha 5.
- El inventario de la interfaz conserva 37/37 rutas ajenas al reproductor, 210/210 ajustes de apariencia y 277/281 ajustes ajenos al reproductor. Se excluyen dos controles de plataforma y dos enlaces promocionales. Las cifras miden cobertura del código.
- Las actualizaciones simuladas desde 2.13.8 con Canvas y WebGL y desde 2.13.3 con WebGL conservaron sesión, tema, navegación, idioma y preferencias manuales de audio durante dos aperturas. Al desactivar WebGL en Alpha 4 no se llegó al Inicio esperado antes de actualizar. Esa situación de partida queda sin verificar.
- Pasaron la comprobación del PIN con 2,4 segundos de retraso, el rechazo de sesión 401, la ausencia del servidor y la recuperación al reabrir. Conviene verificarlo en la LG con un perfil de prueba nuevo.
- Se añadieron dos avisos de audio de webOS a 25 catálogos. Los 27 catálogos de destino tienen las 1.893 claves de origen. Esto no garantiza la calidad lingüística.
- Se comprobaron manifiesto, pantalla de carga, cuatro precargas, imágenes locales, avisos legales, 29 archivos de idioma, 68 recursos de interfaz, 133 scripts ES5 y 59 ES2018 del paquete extraído.
- `npm audit --omit=dev` señaló 11 entradas entre las dependencias fijadas por la herramienta de desarrollo, una de nivel crítico. Todas las rutas aparecen como sobrantes bajo `@webos-tools/cli` 3.2.2. La corrección automática limitada al archivo de dependencias en una copia temporal no cambió nada. El IPK no contiene un árbol `node_modules`. Conviene revisar estas herramientas al actualizar la CLI.
- La auditoría de la interfaz señala [PDF.js 2.6.347](https://github.com/advisories/GHSA-wgrm-67xf-hhpq). El lector ya usa `isEvalSupported: false`. La [comprobación del IPK](../../scripts/mixfin-package-check.mjs) verifica esa mitigación en el lector compilado. El aviso de la dependencia sigue abierto. Usa libros de confianza y estudia una alternativa compatible con webOS 5 antes de ampliar el uso de PDF.

# Tiempo de arranque de Mixfin en webOS

[English](STARTUP-TIMES.md) · [Guía de Alpha 5](PRUEBAS-LG.es.md) · [Pruebas para beta](BETA.es.md)

Consulta la [pantalla de carga y las mediciones de la versión 2.13.7](CARGA.es.md).

El objetivo es bajar de diez segundos desde que se pulsa el icono hasta que se puede navegar por Inicio. En la LG CX con 2.13.4 se informó de **más de 30 segundos** con servidor guardado. También se confirmó que la configuración y los servidores seguían disponibles. Con la 2.13.8, el usuario informó de [menos de diez segundos en la misma LG CX](#resultado-en-la-lg-cx).

## Primera ronda con la 2.13.5

- La [lectura del perfil](../../integration/moonfin/startupReads.js) empieza las consultas independientes en paralelo y comparte los resultados durante el arranque. Cada consumidor recibe su propia copia de los objetos. Una escritura o eliminación invalida la clave. La memoria temporal se vacía al consultar el asistente, al borrar datos o, como máximo, a los ocho segundos.
- La [inicialización de DB8](../../integration/launch-performance.patch) se comparte entre los consumidores. Si ninguno de los dos servicios responde al registro, se esperan hasta 1,5 segundos por servicio. Antes se esperaban cinco por cada uno. La comprobación de lectura dispone de 1,5 segundos. Los límites de las operaciones normales y el orden de prioridad de las ediciones pendientes se conservan. Si DB8 tarda demasiado en abrirse, se usa la copia local durante esa sesión. Un perfil guardado exclusivamente en DB8 puede no estar disponible en ese arranque.
- El [empaquetado](../../scripts/mixfin-ui.mjs) indica al navegador que puede leer antes el script principal, su dependencia de ejecución y los dos archivos de almacenamiento y acceso a los servicios de webOS. Son archivos locales. El navegador decide si aprovecha la precarga.
- En el primer Inicio de Jellyfin para webOS, la consulta opcional de bibliotecas de juegos comparte una espera de hasta 1,2 segundos por petición. La consulta puede terminar en segundo plano. Una respuesta tardía de otra cuenta se descarta. Si el complemento tarda, la identificación de una biblioteca mixta de juegos puede depender inicialmente de su nombre. Después de abrir Inicio se conserva la espera habitual.
- Se mantienen la autenticación, el PIN, los controles de acceso, las consultas de bibliotecas de Jellyfin y los ajustes de reproducción. Un servidor lento al responder a esas consultas todavía puede retrasar el inicio. La prueba con la consulta de juegos bloqueada reproduce una espera posible. No identifica la causa concreta en el televisor.

### Medición en la nube

El [código del IPK 2.13.5](https://github.com/vbasilcowich/luna-webos-mixfin/tree/7427df261f1e42b82c757cd949ef2fbfd99b268b) está en la rama experimental. ID `io.github.vbasilcowich.luna`. El paquete medido tiene 16.011.006 bytes y SHA-256 `8c86952371f552184e2aa0697f0ba4ed70dfb95e8b9afbf41e2620047c15a1ae`. La referencia es el [IPK de prueba 2.13.4](ARRANQUE.es.md).

Se usaron los archivos extraídos de ambos IPK, un perfil ficticio y Chromium a 1920 × 1080 con el identificador de navegador de webOS 5. Cada muestra abre un proceso nuevo. El [cronómetro](../../scripts/mixfin-launch-time.mjs) empieza al navegar al documento. Una vez en Inicio, exige bibliotecas disponibles, un elemento visible con foco, un desplazamiento con ↓ y dos fotogramas de margen. También debe poder volver con ↑. El tiempo de arranque del navegador por parte de webOS queda fuera. La ralentización artificial de CPU no equivale al procesador de la LG.

| Escenario | 2.13.4 (s) | 2.13.5 (s) |
| --- | ---: | ---: |
| DB8 a 150 ms, Canvas 2D (mediana de 3) | 4,936 | 2,637 |
| Sin respuesta de los dos servicios de DB8 | 11,081 | 3,948 |
| DB8 registra la app y no responde al sondeo | 4,012 | 2,822 |
| CPU limitada 4× y DB8 a 250 ms | 11,770 | 5,438 |
| WebGL por software y DB8 a 150 ms | 6,209 | 3,884 |
| Solo almacenamiento local (mediana de 7) | 1,025 | 1,019 |
| Índice de juegos sin respuesta y DB8 a 120 ms | Sin cambio de foco tras 72,111 | 3,908 |

Con DB8 a 150 ms, los tres tiempos de 2.13.4 fueron 4,954 / 4,936 / 4,634 segundos y los de 2.13.5 fueron 2,709 / 2,637 / 2,592 segundos. La mediana bajó un 47 %. Se alternó el orden de las versiones entre rondas. Con este retardo se registraron 39 consultas de lectura antes del primer movimiento en cada apertura de 2.13.4 y 24 en cada apertura de 2.13.5.

Con almacenamiento local la primera medición subió de 1,025 a 1,264 segundos. Tras seis rondas adicionales por versión, la diferencia entre medianas fue de 6 ms. Los tiempos se solaparon (0,869 a 1,262 s y 0,892 a 1,264 s respectivamente). En estas condiciones no hay una mejora clara.

Los demás escenarios tienen una medición por versión. En la prueba del índice de juegos, 2.13.4 hizo dos peticiones y se agotó la prueba sin que ↓ pasara de la portada a las filas. La 2.13.5 hizo una petición y permitió navegar mientras seguía pendiente.

La latencia configurada de Jellyfin es de 60 ms por petición. En la prueba con CPU limitada son 80 ms. El retardo de DB8 se aplica a cada operación. Salvo en la prueba de WebGL, se usó Canvas 2D. Consulta los [comandos para repetir las pruebas](../../LUNA.md#timing-the-first-focus-move).

### Controles de regresión

- 1.643 pruebas del cliente y 261 comprobaciones de interfaz superadas. Se probaron los dos servicios de DB8, lecturas compartidas, cancelación, escrituras, restablecimiento, cierre de sesión pendiente y respuestas tardías de la cuenta anterior.
- En los árboles de código preparados, las únicas diferencias de la app se encuentran en el almacenamiento webOS, el nuevo módulo de lecturas y la consulta del índice de juegos. No se modificaron el reproductor, el renderizado ni los componentes de códecs de audio y vídeo.
- Se compararon 1.325 archivos de ambos paquetes, incluidas las imágenes, fuentes, estilos, traducciones y la plantilla del reproductor. Coincidieron byte a byte. En el manifiesto solo cambió la versión.
- Con una cuenta simulada se comprobó la actualización directa de 2.13.4 a 2.13.5 durante dos aperturas. También se ensayaron la selección de audio y subtítulos, el paso al reproductor, el vídeo sintético H.264/AAC y las peticiones de negociación de TrueHD. Estas pruebas no miden el bitstream ni la señal de la barra.

## Segunda ronda con Jellyfin sin complemento

En la prueba con un servidor guardado, la 2.13.5 volvía a consultar el índice de juegos durante el inicio de sesión y al cargar las filas. Cuando el servidor devolvía HTTP 404, la aplicación hacía tres solicitudes a la misma ruta. Una prueba con el procesador y el servidor ralentizados superó diez segundos. La medición anterior con el índice bloqueado cubría otra situación, donde la petición inicial seguía pendiente.

La [2.13.6 experimental](https://github.com/vbasilcowich/luna-webos-mixfin/tree/2606c7de22871fa819d9b903da92b63d11922d9f) recuerda ese 404 para el mismo servidor y la misma sesión hasta que se muestra Inicio o pasan diez segundos. No guarda el error en disco. Sigue permitiendo reintentos ante errores 401, 403 y 500. Un 404 mantiene la detección por nombre si falta el índice. Además, el estado del asistente se lee junto con el resto del perfil. Se comprueba después de autenticar la cuenta y pasar el control de PIN, como antes.

En la **prueba de estrés en la nube** se ralentizó la CPU de Chromium por un factor de cuatro y se simuló una demora de 250 ms por operación de DB8. Se usó Canvas 2D y se configuró el servidor simulado para que respondiera HTTP 404 en las rutas del complemento. La latencia afecta a todas las solicitudes al servidor simulado. Los tiempos se expresan en segundos hasta que ↓ mueve la selección.

| Demora por petición a Jellyfin | 2.13.4 | 2.13.5 | 2.13.6 |
| --- | ---: | ---: | ---: |
| 500 ms | 12,271 | 8,924 | 7,952 |
| 1.000 ms | 13,205 | 10,334 | 9,112 |

Con 1.000 ms de latencia se muestran las medianas de tres aperturas de las dos versiones más recientes. En la 2.13.5 se midieron 10,334 / 10,518 / 10,201 s y en la 2.13.6, 9,112 / 8,894 / 10,306 s. **El último intento de la 2.13.6 superó el límite de diez segundos.** Inicio se veía a los 5,984 s, pero hasta los 10,306 s no fue posible confirmar el primer desplazamiento. Las otras celdas de la tabla tienen una muestra cada una. Se contó una sola petición del índice de juegos en cada prueba de la 2.13.6. Los resultados dependen del servidor y la carga del equipo. No permiten atribuir a ese complemento la demora comunicada en la LG.

### Comparación de la 2.13.6 con las pruebas anteriores

| Escenario | 2.13.6 (s) |
| --- | ---: |
| DB8 a 150 ms y Jellyfin a 60 ms (mediana de tres) | 2,365 |
| Las mismas demoras con HTTP 404 en el complemento | 2,654 |
| Índice de juegos bloqueado y DB8 a 120 ms | 3,560 |
| Ambos servicios de DB8 sin respuesta | 4,183 |
| WebGL por software y DB8 a 150 ms | 4,405 |
| Solo almacenamiento local | 1,277 |

La primera fila corresponde a 2,551 / 2,365 / 2,263 s. La mediana bajó un 52 % respecto a los 4,936 s de la 2.13.4. Las otras filas tienen una sola muestra. En las pruebas de DB8 sin respuesta, WebGL y almacenamiento local se midieron tiempos más altos que en la ronda de la 2.13.5. Con tan pocas muestras no se puede distinguir una regresión de la variabilidad del entorno.

Playwright sirvió los archivos extraídos de los IPK a Chromium 156 desde un origen HTTP simulado. La política del navegador de nube bloqueó la navegación mediante `file://`. La carga del proceso de webOS y el acceso al almacenamiento físico del televisor quedan pendientes de medición.

### Comprobaciones de la 2.13.6

- Pasaron 1.644 pruebas del cliente y 261 comprobaciones de la interfaz. Las pruebas del arranque verifican la caducidad de la respuesta 404, los cambios de cuenta, las respuestas tardías y la invalidación de los datos del asistente al guardar o borrar. Los fallos de tiempo de la prueba de estrés se contabilizan aparte.
- Se actualizó una cuenta ficticia directamente desde la 2.13.4 y otra desde la 2.13.5 en el mismo origen simulado. En dos aperturas por versión de origen se conservaron el servidor, la sesión, el tema, la posición de la navegación, el reloj, el idioma de subtítulos y las preferencias de DTS y TrueHD. Se comprobó una petición directa de MKV con la selección de audio restaurada.
- También se probó la actualización desde la 2.13.4 con las claves del perfil disponibles solo en DB8. Con ese servicio operativo se recuperaron la sesión, el tema y el estado del asistente. Las preferencias exclusivas del reproductor se guardan en el almacenamiento local y no se recuperan si se borra esa copia. En la TV conviene actualizar sin borrar datos.
- Se probaron la detección de servidores, el asistente de primera ejecución, la selección de perfiles y la vuelta del salvapantallas. Con el servidor de prueba tardando 2,4 s en indicar que la cuenta requería PIN, la aplicación esperó y abrió la pantalla de PIN sin permitir el paso a Inicio.
- Se probaron la selección de audio y subtítulos, la reproducción de un vídeo sintético H.264/AAC y las solicitudes de negociación de TrueHD con modo automático y con activación manual. Quedan fuera el decodificador de la TV y el enlace eARC.
- Frente al código de interfaz preparado para 2.13.5 solo cambiaron `startupReads.js` y `gameLibrary.js`. Los 1.325 recursos comparados con el IPK 2.13.4 coinciden byte a byte. El manifiesto de webOS solo cambió de versión.

El IPK de prueba tiene 16.011.096 bytes y SHA-256 `920084c67456c40d4427183ebb995547ef5b84e965f4550b190a7e8b04686a60`. Mantiene `io.github.vbasilcowich.luna`. Para comparar en la LG se puede actualizar directamente desde 2.13.4, sin instalar versiones intermedias ni borrar datos.

## Arranque con el identificador de dispositivo guardado

Las pruebas anteriores tenían un servidor, una sesión y un asistente completado. Al faltar el identificador de dispositivo, cada proceso debía generar uno y guardarlo. En esta comparación se precargó también un identificador ficticio y se verificó que Mixfin lo usara para consultar el perfil. El navegador se inició de cero en cada apertura. Se mantuvieron los [mismos IPK y el mismo criterio de navegación](../../LUNA.md#cold-start-with-a-saved-device-id).

Se simuló Jellyfin sin el complemento y se usó Canvas 2D. La primera condición aplica 60 ms por petición y 150 ms por operación de DB8. La segunda aplica 1.000 ms por petición, 250 ms por operación de DB8 y CPU ralentizada 4×. Los tiempos se expresan en segundos. Cada columna de medianas se calcula por separado sobre tres aperturas, por lo que las medianas de los dos tramos pueden no sumar la mediana total.

| Jellyfin | Versión | Hasta Inicio | Desde Inicio hasta ↓ | Total | Tres tiempos totales |
| --- | --- | ---: | ---: | ---: | --- |
| 60 ms | 2.13.4 | 3,533 | 0,603 | 4,129 | 4,113 / 4,129 / 4,306 |
| 60 ms | 2.13.6 | 1,157 | 0,665 | 1,822 | 2,195 / 1,700 / 1,822 |
| 1.000 ms | 2.13.4 | 9,894 | 3,382 | 13,657 | 13,760 / 13,657 / 12,622 |
| 1.000 ms | 2.13.6 | 4,053 | 4,081 | 8,473 | 7,240 / 8,473 / 8,688 |

En estas seis aperturas de 2.13.6, el primer movimiento llegó antes de diez segundos. La mejora se concentró en el tiempo hasta Inicio. En la condición más lenta, el tramo posterior fue más largo en 2.13.6 (mediana de 4,081 s frente a 3,382 s). Con tres muestras por condición no se puede atribuir esa diferencia a un cambio concreto. La prueba excluye el tiempo que webOS tarda en iniciar la aplicación desde el icono.

En la prueba anterior de 10,306 s sin identificador guardado, el foco de Inicio apareció a los 5,984 s. El primer movimiento visible tardó otros 4,322 s. En los otros dos intentos esa segunda parte duró 4,129 y 4,293 s. La mayor variación se produjo antes de aparecer Inicio. La prueba no identifica el origen de la espera de más de 30 s en la LG.

## Almacenamiento lento en 2.13.8

Al simular una operación de DB8 de 1.150 ms con un perfil antiguo, el primer movimiento en 2.13.7 tardó 10,35 s en la exploración inicial. El registro de peticiones mostró dos esperas que se podían evitar.

- La lectura de los temas locales coincidía con el guardado que programa la migración de ajustes antiguos. La restauración de la sesión volvía a consultar los ajustes y podía quedar en cola detrás de esa escritura. La [corrección](https://github.com/vbasilcowich/luna-webos-mixfin/tree/0ccfec1a2962b80769b8ad094d693444a8b342a9) espera a tener los temas locales antes de iniciar la migración, sin cambiar los valores guardados.
- Si no había una portada reciente disponible, Inicio volvía a leer la misma caché para saber qué filas habían estado vacías. La segunda lectura repetía también tres limpiezas de versiones antiguas. Ahora se reutiliza el resultado dentro de la misma carga. Una nueva carga vuelve a comprobar el servidor y el usuario.

### Comparación de la lectura de datos

Se alternaron los IPK de 2.13.7 y la [compilación de 2.13.8 anterior al cambio de recuperación gráfica](https://github.com/vbasilcowich/luna-webos-mixfin/tree/0e8030eded665a30014fe2004a708955242030ec). Cada apertura usa un proceso nuevo de Chromium, Canvas 2D y un perfil sintético con servidor, sesión e identificador guardados. Se simuló Jellyfin sin el complemento opcional, con 60 ms por petición. Los [comandos de medición](../../LUNA.md#slow-storage-and-settings-migration) permiten repetir las condiciones. La espera en serie es una simulación de saturación, sin presuponer que la LG procese las peticiones de ese modo.

Los tiempos en segundos van desde la apertura del documento hasta el primer movimiento visible con ↓. La prueba también comprueba la vuelta con ↑. En estas 30 aperturas, sin filas guardadas, la consulta de la caché pasó de dos lecturas a una. En los perfiles migrados a 150 ms, la diferencia entre medianas es menor que la variación entre intentos.

| Tiempo por operación de DB8 | 2.13.7 | 2.13.8 antes del ajuste gráfico | Mediana 2.13.7 | Mediana 2.13.8 |
| --- | --- | --- | ---: | ---: |
| 1.150 ms con ajustes pendientes de migrar | 10,830 / 10,475 / 10,673 | 7,945 / 7,819 / 7,707 | 10,673 | 7,819 |
| 1.150 ms con ajustes migrados | 7,908 / 8,058 / 7,894 | 7,653 / 7,792 / 7,869 | 7,908 | 7,792 |
| 250 ms en serie con ajustes migrados | 6,994 / 6,502 / 6,674 | 6,205 / 6,170 / 6,256 | 6,674 | 6,205 |
| 150 ms con ajustes migrados | 1,930 / 1,841 / 2,501 | 1,717 / 2,267 / 1,922 | 1,930 | 1,922 |
| 150 ms con ajustes pendientes de migrar | 2,108 / 2,306 / 1,690 | 1,799 / 2,160 / 1,953 | 2,108 | 1,953 |

La prueba con una caché reciente de la misma cuenta evitó volver a pedir los títulos en curso. Al caducar la caché, cambiar el usuario o cambiar el servidor, se volvió a consultar Jellyfin. No se modificaron los plazos del PIN, las validaciones del perfil ni el reproductor.

### IPK experimental entregado

El [IPK de Alpha 5](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.8-alpha.5) se publica sin cambios respecto al paquete probado en la LG. La [revisión de origen](https://github.com/vbasilcowich/luna-webos-mixfin/tree/b0783fb018e54d60bcac5ebcf295ad9e14a77996) incluye también la [recuperación por pérdida de WebGL](ARRANQUE.es.md#pantalla-negra-al-abrir-la-2134). En los 1.609 archivos extraídos de la aplicación y el servicio solo cambiaron el HTML de arranque y la referencia al código fuente respecto al paquete de la tabla. El identificador sigue siendo `io.github.vbasilcowich.luna`. El paquete ocupa 16.341.478 bytes y su SHA-256 es `3a1947f45d2b86b1c184f2e0dd25354558d226280c7b54f94fc04651a6f797ff`.

Se repitieron seis aperturas con ese IPK. El cronómetro de la nube no incluye el tiempo que webOS tarda en abrir el documento desde el icono. La prueba vuelve a pulsar ↓ si la primera pulsación llega antes de que haya una fila disponible.

| Condición | Tiempo hasta el primer movimiento |
| --- | ---: |
| DB8 a 150 ms, servidor a 60 ms, ajustes migrados | 1,810 / 1,929 / 2,318 s |
| DB8 a 1.150 ms, servidor a 60 ms, ajustes antiguos | 7,873 s |
| DB8 a 1.150 ms, servidor a 60 ms, ajustes migrados | 7,717 s |
| CPU ralentizada 4×, DB8 a 250 ms, servidor a 1.000 ms, ajustes antiguos | 7,628 s |

Pasaron 1.649 pruebas de cliente y 261 comprobaciones de interfaz. Se comprobó el reintento con OK, la recuperación de sesión y preferencias desde la 2.13.4 y la 2.13.7 y el bloqueo de acceso con PIN mientras la respuesta estaba pendiente. La prueba de selección de pistas y las solicitudes de reproducción directa se hicieron con datos simulados. No se midió la salida de audio del equipo.

**Primera pulsación con filas vacías.** En dos de cuatro ensayos con Canvas 2D y una única pulsación inmediata no se movió el foco. La portada ya se veía. Al retener las cuatro respuestas de novedades con las filas de progreso vacías, la primera pulsación se ignoró y la siguiente funcionó al llegar los títulos. En un ensayo que condicionaba las respuestas a una pulsación se agotó el plazo de las consultas. Aquel escenario bloqueaba parte de la propia carga y se sustituyó por una demora independiente.

El ensayo de una sola pulsación ahora entrega una fila de «Seguir viendo» al liberar su respuesta. Pasó tres veces con Canvas 2D y una con WebGL. La medición de tiempo mantiene las filas de progreso vacías. Con 1,2 s extra para las novedades y almacenamiento local, Inicio apareció a los 1,147 s y el movimiento a los 2,643 s. Con DB8 a 150 ms fueron 3,016 y 3,098 s. La aplicación conserva el comportamiento de navegación original. Puede ser necesario volver a pulsar ↓ si aún no hay filas.

## Resultado en la LG CX

Tras instalar la versión experimental 2.13.8 en la LG OLED55CX6LA con webOS 5, el usuario confirmó que **la pantalla de carga se mostró correctamente y la aplicación tardó menos de diez segundos en cargar**. La prueba cumple el objetivo de carga percibida en ese equipo. El informe no distingue entre un arranque en frío y una reanudación ni incluye un cronometraje hasta el primer movimiento del foco con el mando. Los tiempos exactos de las tablas anteriores proceden de la nube.

El usuario también confirmó que Dolby Vision y Dolby Atmos funcionaron sin retraso perceptible. El [informe de audio](TRUEHD-WEBOS.es.md#prueba-de-reproducción-con-la-2138) recoge qué se puede concluir sobre la señal de entrada de la barra.

### Cómo repetir la medición en frío

1. Mantener el mismo servidor, usuario, tema, red y ajustes para que los tiempos sean comparables.
2. Cerrar la app completamente entre intentos. Iniciar el cronómetro al pulsar el icono. Anotar cuándo aparece el logotipo, cuándo se ve la portada de Inicio y cuándo ↓ mueve el foco a una fila y ↑ permite volver.
3. Repetir tres veces. Separar las reanudaciones desde segundo plano. Anotar los tres tiempos, la mediana y el más lento para comprobar si todas las aperturas en frío quedan por debajo de diez segundos.
4. Si tarda, indicar en qué tramo se concentra la espera. Basta con los tiempos y la versión. No hacen falta direcciones, tokens, acceso remoto ni cambios en el televisor.

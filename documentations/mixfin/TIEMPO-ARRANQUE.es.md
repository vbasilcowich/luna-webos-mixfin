# Tiempo de arranque de Mixfin 2.13.5 en webOS

El objetivo es bajar de diez segundos desde que se pulsa el icono hasta que se puede navegar por Inicio. En la LG CX con 2.13.4 se informó de **más de 30 segundos** con servidor guardado. También se confirmó que la configuración y los servidores seguían disponibles. Falta medir la 2.13.5 en ese equipo.

## Qué se ha cambiado

- La [lectura del perfil](../../integration/moonfin/startupReads.js) empieza las consultas independientes en paralelo y comparte los resultados durante el arranque. Cada consumidor recibe su propia copia de los objetos. Una escritura o eliminación invalida la clave. La memoria temporal se vacía al consultar el asistente, al borrar datos o, como máximo, a los ocho segundos.
- La [inicialización de DB8](../../integration/launch-performance.patch) se comparte entre los consumidores. Si ninguno de los dos servicios responde al registro, se esperan hasta 1,5 segundos por servicio. Antes se esperaban cinco por cada uno. La comprobación de lectura dispone de 1,5 segundos. Los límites de las operaciones normales y el orden de prioridad de las ediciones pendientes se conservan. Si DB8 tarda demasiado en abrirse, se usa la copia local durante esa sesión. Un perfil guardado exclusivamente en DB8 puede no estar disponible en ese arranque.
- El [empaquetado](../../scripts/mixfin-ui.mjs) indica al navegador que puede leer antes el script principal, su dependencia de ejecución y los dos archivos de almacenamiento y acceso a los servicios de webOS. Son archivos locales. El navegador decide si aprovecha la precarga.
- En el primer Inicio de Jellyfin para webOS, la consulta opcional de bibliotecas de juegos comparte una espera de hasta 1,2 segundos por petición. La consulta puede terminar en segundo plano. Una respuesta tardía de otra cuenta se descarta. Si el complemento tarda, la identificación de una biblioteca mixta de juegos puede depender inicialmente de su nombre. Después de abrir Inicio se conserva la espera habitual.
- Se mantienen la autenticación, el PIN, los controles de acceso, las consultas de bibliotecas de Jellyfin y los ajustes de reproducción. Un servidor lento al responder a esas consultas todavía puede retrasar el inicio. La prueba con la consulta de juegos bloqueada reproduce una espera posible. No identifica la causa concreta en el televisor.

## Medición en la nube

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

## Controles de regresión

- 1.643 pruebas del cliente y 261 comprobaciones de interfaz superadas. Se probaron los dos servicios de DB8, lecturas compartidas, cancelación, escrituras, restablecimiento, cierre de sesión pendiente y respuestas tardías de la cuenta anterior.
- En los árboles de código preparados, las únicas diferencias de la app se encuentran en el almacenamiento webOS, el nuevo módulo de lecturas y la consulta del índice de juegos. No se modificaron el reproductor, el renderizado ni los componentes de códecs de audio y vídeo.
- Se compararon 1.325 archivos de ambos paquetes, incluidas las imágenes, fuentes, estilos, traducciones y la plantilla del reproductor. Coincidieron byte a byte. En el manifiesto solo cambió la versión.
- Con una cuenta simulada se comprobó la actualización directa de 2.13.4 a 2.13.5 durante dos aperturas. También se ensayaron la selección de audio y subtítulos, el paso al reproductor, el vídeo sintético H.264/AAC y las peticiones de negociación de TrueHD. Estas pruebas no miden el bitstream ni la señal de la barra.

## Prueba pendiente en la LG

1. Si se prueba esta versión, actualizar sobre la 2.13.4 con el mismo identificador. Conservar los datos. Mantener el mismo servidor, usuario, tema, red y ajustes para que los tiempos sean comparables.
2. Cerrar la app completamente entre intentos. Iniciar el cronómetro al pulsar el icono. Anotar cuándo aparece el logotipo, cuándo se ve la portada de Inicio y cuándo ↓ mueve el foco a una fila y ↑ permite volver.
3. Repetir tres veces. Separar las aperturas desde segundo plano. Anotar los tres tiempos, la mediana y el más lento. Considerar pendiente el objetivo si alguna apertura en frío supera o iguala diez segundos.
4. Si tarda, indicar en qué tramo se concentra la espera. Basta con los tiempos y la versión. No hacen falta direcciones, tokens, acceso remoto ni cambios en el televisor.

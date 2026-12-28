# Arranque de Mixfin para webOS 5

[English](STARTUP.md) · [Guía de Alpha 5](PRUEBAS-LG.es.md) · [Pruebas para beta](BETA.es.md)

Ver el [diagnóstico de la pantalla negra](#pantalla-negra-al-abrir-la-2134), la [pantalla de carga](CARGA.es.md) y las [mediciones desde la 2.13.5](TIEMPO-ARRANQUE.es.md).

La versión experimental **2.13.4** abre siempre la interfaz personalizable de Mixfin. Sin sesión, se muestran el logotipo centrado, las tarjetas de servidores y la opción **Añadir servidor**. Con una sesión válida, se respeta la preferencia del perfil. El inicio automático puede llevarte directamente a Inicio.

![Acceso con un servidor de prueba](startup/Discovered.png)

## Qué ocurrió en Alpha 4

El formulario con «Conectar al servidor» y «Encabezados de proxy» pertenece a la antigua interfaz HTML. La [Alpha 4 publicada](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.3-alpha.4) conservaba dos interfaces con sesiones separadas. Ver ese formulario no implica que se hayan borrado el perfil o los temas.

En Chromium se reprodujo el cambio con el IPK publicado de Alpha 4. Al denegar WebGL se abrió la otra interfaz al cabo de unos 1,4 segundos. Al impedir la carga de un archivo esencial se abrió a los 45,2 segundos. El [código de Alpha 4](https://github.com/vbasilcowich/luna-webos-mixfin/blob/v2.13.3-alpha.4/integration/launch.js) también permitía pulsar rojo o R antes de terminar el arranque. Abrir la raíz del paquete llevaba al mismo formulario. Estos ensayos identifican la pantalla y las vías para llegar a ella. **El desencadenante en la LG sigue sin determinarse.**

## Cambios de la rama experimental

- El manifiesto y la raíz del paquete conducen a `interface/index.html`. El [arranque](../../integration/launch.js) carece de selector, atajos para cambiar de interfaz y límite de 45 segundos. Si un archivo imprescindible no carga o falla la inicialización, OK vuelve a intentar abrir la misma página.
- El [motor de dibujo](../../integration/moonfin/renderer.js) usa WebGL cuando está disponible. Si el navegador rechaza ese contexto y permite Canvas 2D, la misma interfaz se dibuja en el mismo lienzo con sus fuentes, rutas y preferencias. Se corrigieron la reutilización de degradados que dejaba el acceso en blanco y la máscara que borraba la vista previa de Apariencia. La animación de zoom, los desenfoques y la tipografía pueden diferir según el motor.
- El [reproductor](../../integration/moonfin/Player.jsx) y sus ajustes siguen abriéndose dentro de la app. Esta revisión conserva el flujo de pistas, los perfiles de códecs y las claves de almacenamiento. Tampoco copia credenciales entre las antiguas interfaces.

| Inicio | Ajustes → Apariencia |
| --- | --- |
| ![Inicio con biblioteca simulada](startup/Home2D.png) | ![Vista previa con tarjetas de prueba](startup/Appearance2D.png) |

### Dónde encontrar los temas

Abre **Ajustes → Apariencia** para personalizar la navegación, el inicio, las bibliotecas y las fichas. El último paso del asistente de un perfil nuevo permite previsualizar Mixfin, Laguna, Cobre, Midnight, Neon Pulse, Glass y 8-bit Hero. Con un perfil ya configurado puedes cambiar el tema sin borrar la sesión.

Si quieres repetir el asistente, abre **Ajustes → Acerca de → Ejecutar la configuración otra vez**. La app puede posponerlo si tarda más de tres segundos en obtener los ajustes del servidor. Durante el desarrollo, una prueba con una compilación moderna de escritorio llegó directamente a Inicio. En el IPK para webOS 5 el recorrido de seis pasos se completó.

![Paso de temas en el asistente de Mixfin](startup/ThemeOptions.png)

## Comprobaciones en la nube

El IPK de prueba se compiló desde [a4e946f6](https://github.com/vbasilcowich/luna-webos-mixfin/tree/a4e946f6d213573c81f3ead094239e4d7c54c0bb). El archivo de esta prueba ocupa 16.010.778 bytes y su SHA-256 es `77b99309862b61f8d105cd776d1bdb03f5f7e377f042b17cbf95cd704752f01f`. El paquete publicado de Alpha 4 permanece intacto.

Las capturas proceden del IPK extraído. Se usaron datos ficticios y Chromium 156 a 1920 × 1080 con un identificador de navegador webOS Chrome 68. Las pruebas sin WebGL también retiraron la función nativa `roundRect` de Canvas. Los archivos se sirvieron desde un origen simulado. [Comandos para repetir las pruebas](../../LUNA.md).

| Comprobación | Resultado |
| --- | --- |
| Cliente e interfaz | 1.636 pruebas del cliente y 261 comprobaciones de interfaz superadas. |
| Inventario de código | 37 de 37 rutas ajenas al reproductor y 210 de 210 entradas de Apariencia. El recuento no mide el rendimiento en la TV. |
| Inicio | Carga retenida 46 segundos, teclas rojo y R, descubrimiento simulado y acceso desde la raíz. Tres interrupciones de archivos de inicio se recuperaron con OK en la misma interfaz. |
| Personalización | Acceso, Inicio y vista previa con contenido visible sin WebGL. Se recorrieron los seis pasos del asistente con el mando simulado y se comprobaron cambios de tema. |
| Reproducción | Biblioteca, ficha, audio y subtítulos, petición directa de MKV, reproducción H.264/AAC sintética y regreso a Ajustes. La prueba de TrueHD verificó la petición al servidor simulado. No mide la salida eARC. |

### Actualización desde Alpha 4

Se mantuvieron el ID `io.github.vbasilcowich.luna` y la entrada del manifiesto. En la simulación se abrió una cuenta ficticia en la interfaz personalizable de 2.13.3, se cerró la página y se sirvió 2.13.4 en el mismo origen. Con almacenamiento local conservado, en dos arranques se recuperaron perfil, sesión, tema, posición del menú, reloj, idioma de subtítulos y preferencias de DTS y TrueHD. Se comprobaron peticiones autenticadas sin volver a introducir la cuenta. Si solo se inició sesión en el formulario antiguo, puede ser necesario autenticarse en la interfaz personalizable.

### Pendiente en la LG

En una futura prueba autorizada, actualizar encima sin desinstalar ni borrar datos. Comprobar el primer inicio en frío y una reapertura. Verificar el perfil, las tarjetas de acceso cuando proceda, el movimiento del foco, el selector de temas, la vista previa y la vuelta desde el vídeo. Comparar las preferencias antes y después. Si algo falla, anotar la versión, la última pantalla visible y el tiempo de espera, sin incluir servidores, direcciones ni credenciales.

Quedan por validar la carga local de archivos, la memoria disponible, la fluidez, el mando físico, la persistencia real de webOS y la señal de audio recibida por la barra. Ninguna prueba en la nube instaló software ni modificó ajustes de la TV.

## Pantalla negra al abrir la 2.13.4

La última versión confirmada en la LG CX antes de optimizar el arranque era la 2.13.4. Tras volver al menú de LG y abrir la aplicación otra vez, se pudo entrar. Sin una traza de ese momento, quedan dos posibilidades. La aplicación pudo terminar de cargar en segundo plano o webOS pudo crear una página nueva.

### Qué se pudo reproducir

Se extrajo el [IPK de la 2.13.4](https://github.com/vbasilcowich/luna-webos-mixfin/tree/a4e946f6d213573c81f3ead094239e4d7c54c0bb), con SHA-256 `77b99309862b61f8d105cd776d1bdb03f5f7e377f042b17cbf95cd704752f01f`. Se usaron Chromium, WebGL por software y una cuenta ficticia. Para distinguir una reanudación de una recarga se contaron las navegaciones del documento principal y se comparó `performance.timeOrigin`. Se simularon los eventos de visibilidad y `webOSRelaunch`. El sistema real de gestión de memoria y procesos de la LG queda fuera de esta prueba.

| Condición provocada | Resultado observado |
| --- | --- |
| Retener el primer script local, `mixfin-player.js`, antes de ejecutarlo | La 2.13.4 dejó los 2.073.600 píxeles de la captura en negro. Al soltarlo apareció Inicio en el mismo documento. En esta fase todavía no se había consultado Jellyfin. |
| Retener la respuesta del usuario de Jellyfin y volver al primer plano | Con la respuesta pendiente seguía la espera, con un pequeño indicador sobre fondo oscuro. Cuando la respuesta llegó en segundo plano apareció Inicio al volver. Hubo una única navegación y una petición del usuario. |
| Perder el contexto WebGL de la interfaz durante el acceso | El motor de dibujo se detuvo. La ruta interna pasó a `/home` cuando llegaron los datos, pero la captura quedó de un único color azul muy oscuro (`#081328`) y sin aviso. Simular la vuelta al primer plano no lo resolvió. Una recarga explícita creó un segundo documento y recuperó la imagen. |

En la 2.13.4 el [documento de entrada](https://github.com/vbasilcowich/luna-webos-mixfin/blob/a4e946f6d213573c81f3ead094239e4d7c54c0bb/scripts/mixfin-ui.mjs) esperaba un script antes de crear la bienvenida y daba por terminado el arranque al montar la aplicación. La primera espera podía ser completamente negra. El nombre del archivo se refiere a la plantilla del reproductor. No se estaba reproduciendo vídeo.

### Qué cambia en la experimental

Desde la 2.13.7 el logotipo está antes del primer script, con una imagen nativa para webOS y una [animación en la página](CARGA.es.md). Se comprobó que la imagen siguiera visible al retrasar el script. La hora en que webOS presenta el primer fotograma sigue dependiendo del sistema.

La [2.13.8](https://github.com/vbasilcowich/luna-webos-mixfin/tree/b0783fb018e54d60bcac5ebcf295ad9e14a77996) también detecta `webglcontextlost` en el lienzo principal durante la carga. El [código de arranque](../../integration/launch.js) conserva el aviso aunque después lleguen los datos de Inicio. **Pulsa OK si aparece el aviso de reintento.** Se vuelve a abrir la misma aplicación. Una consulta lenta no provoca reinicios y no hay cambio de interfaz. La vigilancia acaba al abrir la primera pantalla y no interviene durante la reproducción.

La [prueba de integración](../../scripts/mixfin-context-check.mjs) utiliza la extensión de prueba de WebGL mientras la respuesta de la cuenta está retenida. Confirmó que la aplicación esperó cuando el contexto seguía sano, conservó el aviso cuando se perdió y recargó una sola vez al pulsar OK. La prueba no acredita que el televisor perdiera el contexto. Una pantalla negra antes de que el sistema entregue el control a la aplicación o un bloqueo completo del proceso tampoco pueden resolverse desde este código.

Para identificar el tramo si vuelve a ocurrir, basta con anotar si apareció el logo, si los puntos seguían moviéndose y si al volver se repitió la presentación o apareció Inicio directamente. En la [prueba de la 2.13.8 en la LG CX](TIEMPO-ARRANQUE.es.md#resultado-en-la-lg-cx) la pantalla de carga apareció correctamente y la aplicación cargó en menos de diez segundos. La causa del incidente de la 2.13.4 sigue sin determinarse.

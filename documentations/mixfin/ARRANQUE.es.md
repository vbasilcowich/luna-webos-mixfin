# Arranque de Mixfin para webOS 5

Consulta la [pantalla de carga y las mediciones de la versión 2.13.7](CARGA.es.md).

Consulta las [mediciones de arranque de 2.13.5 y 2.13.6](TIEMPO-ARRANQUE.es.md) para el seguimiento de rendimiento.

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

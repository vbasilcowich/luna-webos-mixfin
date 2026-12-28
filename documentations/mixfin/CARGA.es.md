# Pantalla de carga de Mixfin 2.13.7

[English](SPLASH.md) · [Guía de Alpha 5](PRUEBAS-LG.es.md) · [Pruebas para beta](BETA.es.md)

![Imagen de carga nativa de Mixfin](../../assets/mixfin/splash.png)

La versión [experimental 2.13.7](https://github.com/vbasilcowich/luna-webos-mixfin/tree/adbc456d5482fac46f2730eae4e10459c7f04b6e) usa el mismo identificador `io.github.vbasilcowich.luna`. Para probarla desde la 2.13.4 o la 2.13.6, actualiza sobre la instalación existente y conserva los datos.

La [investigación de la pantalla negra](ARRANQUE.es.md#pantalla-negra-al-abrir-la-2134) explica la recuperación añadida en la 2.13.8.

## Qué aparece al abrir la aplicación

1. **Antes de ejecutar JavaScript**, webOS puede mostrar la imagen fija indicada en `splashBackground`. El IPK incluye un PNG RGB de 1920 × 1080 que cumple la [especificación de LG](https://webostv.developer.lge.com/develop/references/appinfo-json#splashbackground). El sistema decide cuándo se muestra y cuánto dura. El [informe de la LG CX](TIEMPO-ARRANQUE.es.md#resultado-en-la-lg-cx) confirma que la pantalla de carga se ve en la 2.13.8. No distingue la imagen nativa del primer fotograma de la aplicación.
2. **Al leer el HTML**, el navegador dibuja el mismo logotipo y fondo vectorial antes del primer script. Tres puntos violeta, azul y cian suben y bajan en secuencia. Solo se animan opacidad y transformación. Si el navegador indica que se ha solicitado reducir el movimiento, los puntos permanecen fijos. El dibujo está incluido en ambas páginas de entrada. No hace peticiones de red ni necesita fuentes o complementos.
3. **Al abrir la primera pantalla**, Mixfin retira la animación después de dibujarla. En Inicio utiliza la señal de carga inicial del propio cliente. El acceso, el PIN, los perfiles y el asistente se muestran de forma independiente. Los avisos y los diálogos de salida tienen prioridad. El indicador se detiene si falla el arranque y se ofrece reintentar con OK.

La animación representa actividad. No calcula porcentajes, no exige una duración mínima y no captura el mando. El sistema puede seguir mostrando negro antes de entregar el control a Mixfin. Tampoco se garantiza que el motor del televisor mantenga la animación fluida mientras procesa los scripts.

## Pruebas en la nube

En la primera prueba el fondo desaparecía al montar Inicio y una pulsación inmediata de ↓ podía llegar antes que las filas. El [control de la primera pantalla](../../integration/moonfin/firstScreen.js) ahora espera la señal de Inicio y un dibujo del motor. El [ensayo de integración](../../scripts/mixfin-splash-check.mjs) retrasa por separado el primer script externo, el módulo de acceso, la lectura del usuario y las primeras filas. Comprueba el movimiento de los puntos, el modo de movimiento reducido, la retirada del indicador y el desplazamiento con ↓ y ↑.

Se usó Chromium con servidores y perfiles simulados, un proceso nuevo por apertura y los archivos extraídos de los IPK. El tiempo empieza al navegar al documento y termina al confirmar el primer movimiento visible con ↓, con la pantalla de carga ya retirada. El lanzamiento del proceso por webOS y su pantalla nativa quedan fuera del cronómetro. Los comandos se encuentran en [LUNA.md](../../LUNA.md#timing-the-first-focus-move).

| Versión y condiciones | Tiempos en segundos | Mediana |
| --- | --- | ---: |
| 2.13.6 con identificador guardado | 1,755 / 2,217 / 2,152 | 2,152 |
| 2.13.7 con identificador guardado | 1,886 / 1,990 / 2,462 | 1,990 |
| 2.13.7 con identificador guardado y carga alta | 8,034 / 7,319 / 7,145 | 7,319 |

En los tres casos se simuló Jellyfin sin el complemento opcional, con Canvas 2D. Las dos primeras filas usan 150 ms por operación de DB8 y 60 ms por petición. La tercera usa CPU ralentizada 4×, DB8 a 250 ms y 1.000 ms por petición. Con la 2.13.7 también se midió una apertura con WebGL por software (2,674 s), otra sin identificador guardado (2,375 s) y otra con la consulta opcional de juegos bloqueada (3,406 s). El [informe anterior](TIEMPO-ARRANQUE.es.md) detalla las limitaciones y la variabilidad observada.

La diferencia entre medianas en condiciones normales fue de 0,162 s. Con tres muestras hay variación entre aperturas y no se puede atribuir una mejora de velocidad a la animación. La medición evita contar como utilizable la portada que aún está cubierta.

### Controles de regresión

- Pasaron 1.647 pruebas del cliente y 261 comprobaciones de interfaz. En el árbol de interfaz preparado, los únicos cambios de código respecto a 2.13.6 fueron el punto de entrada y el nuevo módulo de primera pantalla.
- El manifiesto de webOS solo cambió de versión y añadió la ruta de la imagen. Se compararon 1.324 archivos del paquete, incluidos los recursos originales, estilos, fuentes, idiomas y el documento del reproductor. Coincidieron byte a byte con la 2.13.6.
- En la simulación con Canvas 2D y WebGL se comprobó la primera pulsación de ↓ después de la carga. También se ensayaron el reintento con OK, la detección del servidor, el asistente, el PIN, la vuelta del salvapantallas y la selección de pistas.
- Se actualizó una cuenta ficticia desde 2.13.4 y otra desde 2.13.6. Dos aperturas posteriores conservaron la sesión, el servidor, el tema y las preferencias de audio y subtítulos. Se comprobó el envío de solicitudes de reproducción directa, la negociación de TrueHD y la reproducción de un vídeo sintético H.264/AAC. Estas pruebas no miden la salida de audio del equipo.

## Comprobación en la LG CX

- Al abrir en frío, anota cuándo aparece el logo, cuándo empiezan a moverse los puntos y cuándo ↓ permite seleccionar la primera fila. Comprueba con ↑ que se puede volver. Si ves un fondo negro, indica si ocurre antes del logo o entre el logo e Inicio.
- Repite tres veces con el mismo usuario y servidor. Mide desde la pulsación sobre el icono. Separa las reanudaciones desde segundo plano. El objetivo sigue siendo menos de diez segundos en cada apertura en frío.
- Comprueba que sigues conectado y se conservan las preferencias. La pantalla de carga debe desaparecer al entrar y no volver durante la navegación o la reproducción.

El SHA-256 del paquete de prueba es `a3b6e3395a90a700d70b5bc38e7bd50d7ee23d0f83dc6923ac58143e6fc1b8fe`.

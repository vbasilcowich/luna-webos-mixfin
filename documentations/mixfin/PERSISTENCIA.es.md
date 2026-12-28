# Actualización, servidores y perfiles en webOS

[English](STORAGE.md) · [Guía de Alpha 5](PRUEBAS-LG.es.md) · [Pruebas para beta](BETA.es.md)

Mixfin usa el ID `io.github.vbasilcowich.luna`, el tipo DB8 `io.github.vbasilcowich.luna:1` y el prefijo local `mixfin_`. La versión del paquete no interviene en las claves. No encontré un borrado ligado a un cambio de versión. Actualizar sobre la instalación existente permite reutilizar los datos si webOS conserva el almacenamiento de la app. Falta comprobarlo en el LG OLED55CX6LA con webOS 5 y firmware 04.63.25. Desinstalar, borrar datos, cambiar de ID u origen o perder la instalación de Developer Mode puede eliminar el acceso a los datos. No hay recuperación si se pierden ambas copias.

## Actualización a Alpha 5

En Chromium, se abrió el IPK extraído de Alpha 4 (2.13.3) con una cuenta ficticia. Tras cerrarlo, se abrió el de Alpha 5 (2.13.8) dos veces en el mismo origen. Se recuperaron el servidor, la sesión, el tema, el idioma, la posición del menú y las preferencias de DTS y TrueHD. El cliente se identificó como `Mixfin for webOS 2.13.8` y solicitó el MKV original al seleccionar TrueHD. También se habían simulado las actualizaciones desde 2.13.4 y 2.13.7.

El propietario de la LG había confirmado que la 2.13.4 recordaba los servidores y la configuración. La prueba de 2.13.8 confirmó arranque y reproducción. Falta comparar todos los datos antes y después de una actualización concreta en webOS. Si ya tienes la 2.13.8 experimental probada, Alpha 5 contiene el mismo IPK.

## Actualización directa de 2.13.0 a Alpha 4

La [Alpha 4 publicada](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.3-alpha.4) utiliza la versión **2.13.3** y la entrada `interface/index.html`. Comparte con Alpha 1 el ID de aplicación, el servicio `io.github.vbasilcowich.luna.service`, el tipo de DB8 y las claves de sesión. El texto del fabricante ahora es Mixfin. No hay un paso de migración que obligue a instalar Alpha 2 o Alpha 3.

Los [dos IPK públicos de Alpha 1](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.0-alpha.1) indican 2.13.0 en `appinfo.json`. En el archivo `SOURCE.txt` de cada paquete se distinguen [46eafdd9](https://github.com/vbasilcowich/luna-webos-mixfin/tree/46eafdd9ba41966a49378230ac3ef8eac6698949) y [44096271](https://github.com/vbasilcowich/luna-webos-mixfin/tree/440962713c7481900364f9cc3a0d1bb072096728). Se cotejaron las sumas SHA-256 de los dos IPK con las de GitHub. Una compilación local con ese número de versión puede contener otro código.

### Resultados con los dos IPK de Alpha 1

Cada fila resume una simulación independiente por revisión. Los resultados coinciden en ambas. La sesión de prueba incluía servidor, usuario activo y credencial ficticia. Las preferencias de interfaz incluían tema anterior, reloj desactivado, menú lateral, idioma de subtítulos y asistente completado.

| Datos disponibles al abrir Alpha 4 | Sesión e interfaz | DTS y TrueHD manuales |
| --- | --- | --- |
| Almacenamiento local conservado, sin acceso a DB8 | Recuperadas en dos arranques | Se conservaron ambos valores |
| Almacenamiento local conservado, DB8 vacío | Recuperadas en dos arranques. Se volvió a guardar la cuenta en DB8 | Se conservaron ambos valores |
| Solo DB8 con los registros de perfil y ajustes, almacenamiento local vacío | Recuperadas en dos arranques | Faltaron las dos claves locales |
| Sin ninguna copia | No hay una fuente local de recuperación | No se pueden recuperar desde la app |

La última fila describe el límite del almacenamiento. Las tres anteriores se probaron en Chromium. Con solo los registros de DB8, que se recupere el perfil no garantiza recuperar todos los ajustes. El [reproductor](../../src/utils/PlayerSettings.js) lee `player:enableDts` y `player:enableTrueHd` del almacenamiento local. Si faltan y no se restauran por otra vía, sus valores predeterminados son automáticos.

### Método y límites

1. Se extrajeron los IPK y se usó el servidor simulado de [luna-smoke.mjs](../../scripts/luna-smoke.mjs). La versión antigua abrió Inicio con un perfil ficticio. Se cerró y se inspeccionó el estado guardado antes de cargar el paquete nuevo. Se mantuvo el mismo origen en Chromium. No se volvieron a insertar las preferencias durante el arranque de Alpha 4.
2. En las pruebas de DB8 se sustituyó el puente de webOS por uno en memoria. Para reproducir la pérdida del almacenamiento local se prepararon registros de DB8 a partir de las claves de la versión antigua y se vació el almacenamiento del navegador de prueba. Esto comprueba cómo lee la aplicación esos registros. Se desconoce qué copias existen en una TV concreta.
3. En ambos arranques se revisaron las claves recuperadas y se observó el uso de la credencial ficticia en peticiones al servidor simulado. En una pasada adicional con almacenamiento local se seleccionó una pista TrueHD tras el segundo arranque. El reproductor solicitó el MKV original con el ajuste heredado. La prueba usa metadatos de audio simulados y no mide la señal por eARC.
4. Se probó por separado la interfaz alternativa, que mantuvo su propia sesión y los ajustes de DTS y TrueHD con almacenamiento local. También se ensayó la ruta principal desde Alpha 2 y Alpha 3 con almacenamiento local. En ambos casos se conservó el perfil y las preferencias durante dos arranques.

En un primer ensayo se escribieron preferencias directamente en el almacenamiento mientras la versión anterior estaba abierta. Los valores leídos al reiniciar variaron. Un control con Alpha 3 mostró que el cierre ya había repuesto los valores de la app antes de ejecutar Alpha 4. Para aislar la actualización se repitieron los ensayos con las preferencias presentes al iniciar la versión antigua y se comprobó su contenido después de cerrarla.

**En la TV sigue pendiente comprobar el instalador, DB8, el almacenamiento local y la validez de la sesión en un Jellyfin real.** Si decides actualizar, anota primero los ajustes del reproductor y comprueba que puedes volver a identificarte. Conserva la instalación existente y cancela si se pide desinstalar o borrar datos. Comprueba el perfil y las preferencias en dos arranques, siguiendo la [guía para LG](PRUEBAS-LG.es.md).

## Qué se conserva

- Para ajustes, asistente, identificador del dispositivo, servidores y perfil activo, una consulta DB8 vacía ya no oculta la copia local de Alpha 1. Se actualiza el registro existente por ID y revisión. Una operación local pendiente prevalece al recuperar DB8, también al cerrar sesión. Sin marca pendiente se prefiere DB8. No se puede deducir cuál era la copia más nueva si ya diferían antes de migrar.
- Se intenta guardar al ocultar o cerrar la interfaz. Una interrupción brusca, la falta de espacio o la denegación de ambos almacenes aún pueden impedir el guardado. La sincronización de ajustes del servidor puede cambiar preferencias después de arrancar.
- Antes, los NAS encontrados sin iniciar sesión se perdían al salir. Ahora se recuerdan hasta ocho direcciones Jellyfin recientes durante siete días desde su detección. El reloj ◷ indica una dirección pendiente de confirmar. La lista local solo contiene dirección HTTP(S) raíz o /jellyfin, nombre público, tipo y fecha. No se conserva una URL con usuario, contraseña, parámetros o fragmento. Los proxies con otros prefijos siguen disponibles mediante alta manual. La caché no autentica, ni sustituye al descubrimiento en red. Comprueba la dirección antes de identificarte.
- En la pantalla principal de acceso, mantén pulsado OK sobre un reciente para olvidarlo. El descubrimiento en vivo puede encontrarlo de nuevo. En el acceso alternativo disponible hasta Alpha 4, borrar servidores guardados limpia también los recientes. La eliminación de la cuenta y el cierre de sesión tienen alcance distinto de olvidar una dirección.

## Seguridad

Los perfiles ya recordaban nombre, ID y token de Jellyfin. Se mantienen los controles de acceso del perfil. El inicio de sesión usa la contraseña para autenticar, sin guardarla para rellenar campos. La migración descarta campos de contraseña conocidos, retira la copia redundante de sesión y evita duplicar el almacenamiento de la interfaz en los ajustes por usuario del reproductor. No importa cuentas de Litefin ni de Moonfin. El reproductor recibe la sesión en memoria.

DB8 y localStorage **no ofrecen aquí una garantía de almacenamiento secreto**. No se ha verificado un llavero accesible para esta app en webOS 5. El token revocable da acceso a la cuenta y puede quedar en ambas copias. Un borrado pendiente espera a recuperar el servicio. En una TV compartida usa HTTPS, Quick Connect y un perfil con permisos limitados. Cierra sesión al terminar y revoca el dispositivo en Jellyfin si se pierde el control de la TV. Evita compartir volcados, enlaces multimedia o registros con tokens. Una autenticación caducada puede exigir volver a entrar.

## Verificación

En la nube se usaron datos ficticios. Las cinco pruebas de `node --test tests/MixfinPersistence.test.js` cubren caducidad, deduplicación, migración, recuperación, orden de escritura, salida sin conexión y aislamiento. Con Node 24, `node scripts/mixfin-persistence-check.mjs <directorio-de-la-UI-preparada>` ejecuta la implementación webOS con un puente DB8 simulado, ajustes y gestor de perfiles reales. Verifica actualización, migración de la descripción de fichas, cierre antes del temporizador, fallo de escritura, salida y restablecimiento. Las 261 comprobaciones de la interfaz también pasaron. Estos ensayos simulan reinicios del código con el mismo almacenamiento. No ejecutan el instalador LG.

Cuando se autorice una prueba física, anota la versión, el ID, el tema, la posición del menú, las preferencias de pistas y el asistente. Usa un perfil de prueba y un segundo servidor descubierto sin iniciar sesión. Actualiza sin desinstalar y comprueba los datos tras un arranque en frío. Distingue los recientes de los equipos detectados en vivo. Verifica cambio de usuario y cierre de sesión tras otro reinicio. Confirma que continúa la selección de audio y subtítulos y compara el modo de reproducción en Jellyfin con el mismo archivo.

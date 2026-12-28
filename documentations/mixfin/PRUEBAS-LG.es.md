# Mixfin Alpha 5 para LG webOS 5

[Descargar el IPK](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.8-alpha.5/Mixfin-2.13.8-Alpha-5-webOS5.ipk) · [SHA256SUMS](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.8-alpha.5/SHA256SUMS) · [Versión](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.8-alpha.5) · [Código fuente](https://github.com/vbasilcowich/luna-webos-mixfin/tree/v2.13.8-alpha.5) · [English](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.8-alpha.5/Mixfin-Alpha-5-Guide.en.md)

Mixfin es un fork independiente de Litefin con integraciones visuales de Moonfin. Alpha 5 distribuye el mismo paquete experimental **2.13.8**. Si ya lo probaste, no hace falta volver a instalarlo.

En una OLED55CX6LA, el propietario confirmó que la pantalla de carga aparece correctamente, que la app tarda menos de diez segundos en cargar y que Dolby Vision y Dolby Atmos funcionan sin retraso perceptible. Queda por identificar el formato exacto recibido por eARC.

## 1. Comprobar el archivo y actualizar sin desinstalar

Descarga `Mixfin-2.13.8-Alpha-5-webOS5.ipk` en el ordenador. En Windows puedes obtener la suma con `Get-FileHash .\Mixfin-2.13.8-Alpha-5-webOS5.ipk -Algorithm SHA256`. En Linux usa `sha256sum Mixfin-2.13.8-Alpha-5-webOS5.ipk` y en macOS, `shasum -a 256 Mixfin-2.13.8-Alpha-5-webOS5.ipk`. Compárala con el archivo SHA256SUMS de la versión y descarta la descarga si difiere.

SHA-256 del IPK de 16.341.478 bytes

```text
3a1947f45d2b86b1c184f2e0dd25354558d226280c7b54f94fc04651a6f797ff
```

**No desinstales Mixfin ni borres sus datos.** Antes de cerrar la app anota en privado el tema, la posición del menú, el servidor, el perfil, los idiomas, DTS y TrueHD. Cierra Mixfin normalmente. Instala el IPK encima con el mismo gestor y el mismo método que usaste antes. Confirma el identificador `io.github.vbasilcowich.luna` y la subida de versión, por ejemplo, de Alpha 4 (2.13.3) a 2.13.8. Litefin usa otro identificador. Si el gestor exige desinstalar o borrar datos, cancela y guarda el mensaje.

Comprueba **Ajustes → Acerca de → Versión 2.13.8** y compara el perfil y las preferencias en dos arranques. La actualización simulada conservó las preferencias en el navegador. Verifica los ajustes del reproductor en la LG antes de probar audio. Si solo se conserva la base de datos DB8 de webOS, es posible recuperar la cuenta y la interfaz y perder los ajustes locales de DTS y TrueHD. Si Jellyfin revocó la sesión, tendrás que volver a identificarte. No restablezcas la app si falta algo. [Persistencia y límites](https://github.com/vbasilcowich/luna-webos-mixfin/blob/experimental/webos-playback/documentations/mixfin/PERSISTENCIA.es.md).

## 2. Instalar desde el ordenador

**Si ya instalas IPK en esa LG**, usa tu gestor y la conexión que ya funcionan. Selecciona la TV y pasa al paso 4. En una TV con root o Homebrew, evita cambiar el modo de desarrollo o instalar la aplicación Developer Mode encima de la configuración existente. Si desconoces cómo está configurada, compruébalo antes de cambiar nada. Esta prueba no requiere modificar DTS Restore Plus ni actualizar el firmware.

**En una LG sin modificar y sin configurar**, puedes usar [Developer Mode de LG](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app) y [webOS Dev Manager para ordenador](https://github.com/webosbrew/dev-manager-desktop/releases/latest).

1. Conecta el ordenador y la LG a la misma red local de confianza. En la TV instala **Developer Mode** desde LG Content Store, inicia sesión con una cuenta de desarrollador de LG y activa **Dev Mode Status**. Acepta el reinicio.
2. Vuelve a abrir Developer Mode. Activa **Key Server**. Consulta la IP local y la frase de emparejamiento en la pantalla.
3. En webOS Dev Manager elige **Add Device**, selecciona la conexión de Developer Mode e introduce la IP. Si se solicitan, usa el puerto 9922 y el usuario `prisoner`. Introduce la frase respetando las mayúsculas solo en tu gestor local. No compartas la frase ni abras puertos del router.
4. En **Apps → Install** elige la instalación desde archivo local, selecciona el IPK y confirma el dispositivo y el identificador. Cuando termine, abre **Mixfin** desde la lista o el menú de LG.
5. Conecta con la dirección de tu servidor Jellyfin accesible desde la TV. Usa un perfil de prueba para no cambiar el progreso de tu cuenta principal. Verifica que Litefin siga abriendo con su sesión anterior.

En el modo oficial de LG, revisa **Remain Session** y usa **Extend** antes de que caduque. Al desactivarse el modo pueden eliminarse las aplicaciones de desarrollo. Para retirar Mixfin usa **Remove** solo en `io.github.vbasilcowich.luna`. No hace falta desactivar el modo ni borrar la caché global de la TV.

## 3. Arranque, mando y navegación

- [ ] Con un perfil guardado, mide tres aperturas desde el icono hasta poder mover el foco con el mando. Cierra la app por completo entre intentos. Anota por separado la reanudación. Conserva el PIN si está configurado.
- [ ] Comprueba el logo de Mixfin y los puntos de carga. Con movimiento reducido pueden aparecer estáticos. Si se ofrece un reintento tras un error, pulsa OK y anota el resultado.
- [ ] Si las primeras filas de Inicio están vacías, anota cuándo aparece la primera fila navegable. Puede hacer falta pulsar ↓ de nuevo cuando se llene.

Usa primero la cruceta, OK y Atrás, sin puntero. Repite con el puntero del Magic Remote y anota diferencias.

- [ ] En Acerca de comprueba los cuatro QR de Mixfin para el repositorio, las incidencias, las licencias y la privacidad. Prueba volver con Atrás.
- [ ] Si aparece el asistente, cambia la vista previa con ↑ y ↓. Elige con OK u omite con dos pulsaciones de Atrás.
- [ ] En Inicio cambia de fila y desplázate hacia los dos extremos. Debe haber un único foco visible. Abre Biblioteca, elige una película que esté varias filas más abajo y abre su ficha.
- [ ] En la ficha Frost, desde Reproducir pulsa ↑ y → para escoger audio. Debajo está el selector de subtítulos. Comprueba idioma y pista elegida. Cierra el selector con Atrás y verifica que sigues en la ficha.
- [ ] Inicia un vídeo. Prueba pausa, avance, retroceso y reanudación. Cierra los controles con Atrás si están visibles. Vuelve a la ficha y después a la biblioteca. Comprueba si el foco vuelve al título y se conserva la posición de la lista.
- [ ] Prueba búsqueda y favoritos. Cambia una opción visible en Ajustes → Apariencia, por ejemplo el reloj. Cierra y abre Mixfin para comprobar si se guarda. Prueba también suspender y reanudar la TV.

## 4. Comprobar Direct Play en Jellyfin

1. Empieza con un MP4 H.264 de 1080p, audio AAC estéreo y subtítulos desactivados. Usa una muestra propia conocida. Deja **Forzar reproducción directa** en **Desactivado (Automático)** y **Forzar transcodificación** apagado. Comprueba que el límite de calidad permita la tasa del archivo.
2. Reproduce al menos un minuto. Desde otro dispositivo, abre el panel de administración de Jellyfin y localiza la sesión activa de Mixfin. Consulta sus detalles de reproducción o las estadísticas del reproductor. Si no puedes ver el método, anótalo como desconocido.
3. Busca **Direct Play / Reproducción directa**. Anota por separado el método, códec de vídeo y audio de origen y destino, y el motivo de conversión si aparece. Salta 30 segundos y comprueba la sincronía. Detén, abre de nuevo y prueba Continuar con un título que ya tenga progreso guardado.
4. Repite con un MKV conocido. Comprueba otra vez el panel tras cada cambio de pista. Si falla el control AAC, anota ese resultado antes de atribuir los fallos a DTS.

| Indicación | Interpretación |
| --- | --- |
| Direct Play | Jellyfin entrega el archivo original. El dispositivo aún puede procesar el audio. |
| Remux | Se cambia el contenedor. Comprueba si se copian ambas pistas. |
| Direct Stream | El vídeo puede copiarse mientras se convierte el audio. Revisa las pistas de salida. |
| Transcoding | Se convierte contenido. Registra el motivo y qué pistas cambian, incluido el posible quemado de subtítulos. |

### Qué falta validar en la LG

En el panel busca la ficha cuyo tiempo avanza durante la reproducción. Comprueba el título, el perfil y la hora. Pueden persistir fichas con nombres antiguos. Confirma la versión instalada en el gestor y en Acerca de.

| Prioridad | Muestras | Qué comprobar |
| --- | --- | --- |
| Referencia | H.264/AVC 1080p con AAC estéreo, AC-3 5.1 y E-AC-3 (DD+) | Audio, sincronía, cambio de idioma, reanudación y método de entrega |
| Audio por eARC | TrueHD 7.1 con Atmos y DD+ con Atmos | Compara el mismo pasaje, el índice de pista y la información de entrada de la barra |
| Audio por eARC | DTS 5.1, DTS-HD MA y HRA, DTS:X | Distingue el núcleo DTS de la extensión HD. Prueba 48 y 96 kHz si dispones de muestras |
| Vídeo 4K | HEVC Main y Main 10, SDR, HDR10 y HLG | Revisa fluidez, color, activación de HDR y saltos con audio conocido |
| Dolby Vision | HEVC con perfiles 5, 7 y 8.1 en los contenedores disponibles | Anota Dolby Vision, HDR10 de base, conversión, color incorrecto o fallo. No presupongas que se procesa la capa de mejora |
| Otras muestras | VP9, AV1, MPEG-2 y VC-1. FLAC, Opus, MP3 y PCM | Anota por separado Direct Play, remux, conversión o error |

Esta lista propone pruebas. No implica soporte de todos los formatos. Para aislar la causa cambia una sola variable cada vez. Si el mismo contenido está disponible en MKV y MP4, compara ambos. Anota cualquier cambio del método al activar subtítulos.

## 5. Comparar DTS y DTS-HD

Empieza con volumen bajo. Anota la conexión de la barra, el estado de eARC, la salida de sonido digital de la LG y si DTS Restore Plus está activo. Mantén esos ajustes fijos durante la comparación. Identifica las pistas en la información multimedia del servidor. Usa, si están disponibles, una pista DTS convencional, otra DTS-HD MA o HRA y una alternativa AAC o AC-3. Deja los subtítulos apagados.

En **Ajustes → Reproducción → Reproductor → Ajustes avanzados de códec → Estado forzado de Passthrough DTS**, cambia únicamente el ajuste de DTS. Detén y vuelve a iniciar el mismo fragmento después de cada cambio.

| Prueba | Pista | Ajuste DTS | Qué comprobar |
| --- | --- | --- | --- |
| A | DTS convencional | Predeterminado | Método, sonido y lectura de la barra como referencia |
| B | DTS-HD | Predeterminado | Si cambia el método o hay silencio |
| C | La misma DTS-HD | Forzar activar | Si Jellyfin conserva el audio original, si se oye y qué indica la barra |
| D | La misma DTS-HD | Forzar desactivar | Si el servidor ofrece una conversión compatible y recupera el sonido |

Prueba cambiar de DTS-HD a AAC o AC-3 y volver desde los controles durante la reproducción. Anota cortes, desfase y si se mantiene la posición. Si hay silencio o ruido, detén la prueba y usa la pista compatible. Al terminar recupera el ajuste que tenías antes de probar.

**Separa tres observaciones** — pista seleccionada, audio entregado por Jellyfin y señal indicada por la barra. Una pista DTS-HD MA con Direct Play y una barra que indica «DTS» puede estar reproduciendo solo el núcleo DTS. El sonido audible, eARC o Direct Play por sí solos no confirman DTS-HD MA ni passthrough. Si el equipo no identifica el formato recibido con precisión, registra «sin confirmar».

### Dolby TrueHD

Mantén fijos la TV, la barra y DTS Enabler. Anota primero la preferencia TrueHD de Mixfin. Si ya está activa, conserva ese ajuste en la primera pasada. Usa el reproductor nativo en modo automático, sin forzar Direct Play globalmente. Elige la pista TrueHD explícitamente. En Alpha 5, volver a elegir el MKV original después de una conversión debe permitir que se negocie otra vez cuando lo admita la configuración. Comprueba en Jellyfin el índice de pista, si el vídeo se copia, el audio de salida y el motivo de conversión. Compara después una pista DD+ del mismo vídeo. Una indicación de Atmos o Direct Play por sí sola no acredita TrueHD por eARC. La opción manual de la app es experimental y podría causar silencio. Mantén el volumen bajo y detén la prueba si hay ruido. [Guía de diagnóstico](https://github.com/vbasilcowich/luna-webos-mixfin/blob/experimental/webos-playback/documentations/mixfin/TRUEHD-WEBOS.es.md).

## 6. Subtítulos

Usa el mismo vídeo y una pista de audio ya comprobada. Elige una escena con diálogo y compara el mismo instante en cada pasada.

- [ ] Comienza con subtítulos desactivados. Selecciona un SRT externo desde la ficha y verifica acentos, saltos de línea y sincronización.
- [ ] Durante el vídeo cambia a otra pista o idioma integrado, si existe. Salta hacia delante y atrás. Comprueba que no se solapan textos ni cambia el audio.
- [ ] Desactiva los subtítulos y comprueba que desaparecen. Sal y reanuda. Anota qué pista recupera el reproductor.
- [ ] Prueba por separado ASS/SSA y PGS si están disponibles. Revisa estilos, posición, cortes y el método de Jellyfin en cada cambio. Si el servidor quema los subtítulos, anota la transcodificación y su motivo.

## 7. Comunicar resultados

Usa la incidencia de [navegación](https://github.com/vbasilcowich/luna-webos-mixfin/issues/1), [reproducción y subtítulos](https://github.com/vbasilcowich/luna-webos-mixfin/issues/2) o [DTS](https://github.com/vbasilcowich/luna-webos-mixfin/issues/3). Copia este bloque una vez por caso. Oculta nombres, direcciones de red, credenciales, códigos de emparejamiento, enlaces de reproducción y tokens. Evita adjuntar registros completos.

```text
Mixfin 2.13.8 Alpha 5
Versión anterior y preferencias recuperadas tras dos arranques =
LG, webOS, firmware y versión de Jellyfin =
Tiempos de arranque y reanudación / mando o puntero =
Pasos, resultado esperado y observado =
Contenedor, vídeo, audio seleccionado y subtítulos =
Método Jellyfin, pistas de salida y motivo de conversión =
DTS Restore Plus, ajuste DTS, conexión, eARC y salida digital =
Sonido, sincronía e indicación exacta de la barra =
Resultado (correcto, fallo, sin confirmar o sin probar) =
```

# Mixfin 2.13.0 alpha 1 en LG webOS 5

[Descargar desde la prerelease](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.0-alpha.1) · [Capturas](https://github.com/vbasilcowich/luna-webos-mixfin/tree/550b3d82/documentations/mixfin) · [Código del IPK](https://github.com/vbasilcowich/luna-webos-mixfin/tree/440962713c7481900364f9cc3a0d1bb072096728)

Esta primera prueba combina la interfaz de Moonfin con el reproductor de vídeo de Litefin. Se ha probado en Chromium con una biblioteca simulada. Quedan por validar el arranque en la LG, el mando, el decodificador y la salida de audio. La configuración de referencia es LG OLED55CX6LA, webOS 5, firmware 04.63.25, DTS Restore Plus y barra Hisense AX5140Q.

## 1. Antes de instalar

Descarga [**Mixfin-2.13.0-webOS5-44096271.ipk**](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.0-alpha.1/Mixfin-2.13.0-webOS5-44096271.ipk) en el ordenador. Esta compilación muestra la M de Mixfin en el lanzador. La anterior termina en `46eafdd9.ipk` y muestra la luna. Los ZIP y TAR de código fuente son para desarrollo. El IPK ocupa 15.999.686 bytes. Compara su SHA-256 con el siguiente valor. Si difiere, descarta esa descarga.

```text
66773b2e6349e2db9033a6b0ca51a60cb778f4af546e7c9e414d38bc2a59989c
```

En PowerShell, abre la carpeta de descarga y ejecuta

```powershell
Get-FileHash .\Mixfin-2.13.0-webOS5-44096271.ipk -Algorithm SHA256
```

En Linux usa `sha256sum Mixfin-2.13.0-webOS5-44096271.ipk` y en macOS, `shasum -a 256 Mixfin-2.13.0-webOS5-44096271.ipk`.

**Comprueba el identificador antes de aceptar.** Mixfin usa `io.github.vbasilcowich.luna`. Litefin usa `org.litefin.app` y se conserva. Si ya hay una Luna CX Test o Mixfin con el primer identificador, ambas comparten espacio y versión interna 2.13.0. Anota sus ajustes antes de actualizar. Prueba primero a instalar encima y vuelve a abrir el menú de la TV para comprobar el icono. Si se rechaza por versión duplicada, desinstalar solo la prueba anterior puede borrar sus perfiles y preferencias.

## 2. Instalar desde el ordenador

**Si ya instalas IPK en esa LG**, usa tu gestor y la conexión que ya funcionan. Selecciona la TV y pasa al paso 4. En una TV con root o Homebrew, evita cambiar el modo de desarrollo o instalar la aplicación Developer Mode encima de la configuración existente. Si desconoces cómo está configurada, compruébalo antes de cambiar nada. Esta prueba no requiere modificar DTS Restore Plus ni actualizar el firmware.

**En una LG sin modificar y sin configurar**, puedes usar [Developer Mode de LG](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app) y [webOS Dev Manager para ordenador](https://github.com/webosbrew/dev-manager-desktop/releases/latest).

1. Conecta el ordenador y la LG a la misma red local de confianza. En la TV instala **Developer Mode** desde LG Content Store, inicia sesión con una cuenta de desarrollador de LG y activa **Dev Mode Status**. Acepta el reinicio.
2. Vuelve a abrir Developer Mode. Activa **Key Server**. Consulta la IP local y la frase de emparejamiento en la pantalla.
3. En webOS Dev Manager elige **Add Device**, selecciona la conexión de Developer Mode e introduce la IP. Si se solicitan, usa el puerto 9922 y el usuario `prisoner`. Introduce la frase respetando las mayúsculas solo en tu gestor local. No compartas la frase ni abras puertos del router.
4. En **Apps → Install** elige la instalación desde archivo local, selecciona el IPK y confirma el dispositivo y el identificador. Cuando termine, abre **Mixfin** desde la lista o el menú de LG.
5. Conecta con la dirección de tu servidor Jellyfin accesible desde la TV. Usa un perfil de prueba para no cambiar el progreso de tu cuenta principal. Verifica que Litefin siga abriendo con su sesión anterior.

En el modo oficial de LG, revisa **Remain Session** y usa **Extend** antes de que caduque. Al desactivarse el modo pueden eliminarse las aplicaciones de desarrollo. Para retirar Mixfin usa **Remove** solo en `io.github.vbasilcowich.luna`. No hace falta desactivar el modo ni borrar la caché global de la TV.

## 3. Mando y navegación

Usa primero la cruceta, OK y Atrás, sin puntero. Repite con el puntero del Magic Remote y anota diferencias.

- [ ] En el asistente cambia la vista previa con ↑ y ↓. Elige con OK u omite con dos pulsaciones de Atrás.
- [ ] En Inicio cambia de fila y desplázate hacia los dos extremos. Debe haber un único foco visible. Abre Biblioteca, elige una película que esté varias filas más abajo y abre su ficha.
- [ ] En la ficha Frost, desde Reproducir pulsa ↑ y → para escoger audio. Debajo está el selector de subtítulos. Comprueba idioma y pista elegida. Cierra el selector con Atrás y verifica que sigues en la ficha.
- [ ] Inicia un vídeo. Prueba pausa, avance, retroceso y reanudación. Cierra los controles con Atrás si están visibles. Vuelve a la ficha y después a la biblioteca. Comprueba si el foco vuelve al título y se conserva la posición de la lista.
- [ ] Prueba búsqueda y favoritos. Cambia una opción visible en Ajustes → Apariencia, por ejemplo el reloj. Cierra y abre Mixfin para comprobar si se guarda. Prueba también suspender y reanudar la TV.

Si la interfaz se queda en negro, espera hasta 45 segundos. Si no responde, vuelve a abrir Mixfin y pulsa el botón rojo durante el arranque. La interfaz alternativa basada en Litefin usa otra sesión. Anota en cuál de las dos interfaces hiciste las pruebas.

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

## 5. Comparar DTS y DTS-HD

Empieza con volumen bajo. Anota la conexión de la barra, el estado de eARC, la salida de sonido digital de la LG y si DTS Restore Plus está activo. Mantén esos ajustes fijos durante la comparación. Identifica las pistas en la información multimedia del servidor. Usa, si están disponibles, una pista DTS convencional, otra DTS-HD MA o HRA y una alternativa AAC o AC-3. Deja los subtítulos apagados.

En **Ajustes → Reproducción → Reproductor → Ajustes avanzados de códec → Estado forzado de Passthrough DTS**, cambia únicamente el ajuste de DTS. Detén y vuelve a iniciar el mismo fragmento después de cada cambio.

| Prueba | Pista | Ajuste DTS | Qué comprobar |
| --- | --- | --- | --- |
| A | DTS convencional | Predeterminado | Método, sonido y lectura de la barra como referencia |
| B | DTS-HD | Predeterminado | Si cambia el método o hay silencio |
| C | La misma DTS-HD | Forzar activar | Si Jellyfin conserva el audio original, si se oye y qué indica la barra |
| D | La misma DTS-HD | Forzar desactivar | Si el servidor ofrece una conversión compatible y recupera el sonido |

Prueba cambiar de DTS-HD a AAC o AC-3 y volver desde los controles durante la reproducción. Anota cortes, desfase y si se mantiene la posición. Si hay silencio o ruido, detén la prueba y usa la pista compatible. Al terminar restablece **Predeterminado (capacidad del dispositivo)**.

**Separa tres observaciones** — pista seleccionada, audio entregado por Jellyfin y señal indicada por la barra. Una pista DTS-HD MA con Direct Play y una barra que indica «DTS» puede estar reproduciendo solo el núcleo DTS. El sonido audible, eARC o Direct Play por sí solos no confirman DTS-HD MA ni passthrough. Si el equipo no identifica el formato recibido con precisión, registra «sin confirmar».

## 6. Subtítulos

Usa el mismo vídeo y una pista de audio ya comprobada. Elige una escena con diálogo y compara el mismo instante en cada pasada.

- [ ] Comienza con subtítulos desactivados. Selecciona un SRT externo desde la ficha y verifica acentos, saltos de línea y sincronización.
- [ ] Durante el vídeo cambia a otra pista o idioma integrado, si existe. Salta hacia delante y atrás. Comprueba que no se solapan textos ni cambia el audio.
- [ ] Desactiva los subtítulos y comprueba que desaparecen. Sal y reanuda. Anota qué pista recupera el reproductor.
- [ ] Prueba por separado ASS/SSA y PGS si están disponibles. Revisa estilos, posición, cortes y el método de Jellyfin en cada cambio. Si el servidor quema los subtítulos, anota la transcodificación y su motivo.

## 7. Comunicar resultados

Usa la incidencia de [navegación](https://github.com/vbasilcowich/luna-webos-mixfin/issues/1), [reproducción y subtítulos](https://github.com/vbasilcowich/luna-webos-mixfin/issues/2) o [DTS](https://github.com/vbasilcowich/luna-webos-mixfin/issues/3). Copia este bloque una vez por caso. Oculta nombres, direcciones de red, credenciales, códigos de emparejamiento, enlaces de reproducción y tokens. Evita adjuntar registros completos.

```text
Mixfin 2.13.0 alpha 1 / 44096271
LG, webOS, firmware y versión de Jellyfin =
Interfaz principal o alternativa / mando o puntero =
Pasos, resultado esperado y observado =
Contenedor, vídeo, audio seleccionado y subtítulos =
Método Jellyfin, pistas de salida y motivo de conversión =
DTS Restore Plus, ajuste DTS, conexión, eARC y salida digital =
Sonido, sincronía e indicación exacta de la barra =
Resultado (correcto, fallo, sin confirmar o sin probar) =
```

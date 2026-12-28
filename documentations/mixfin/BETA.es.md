# Pruebas de Mixfin para Beta 1 en LG webOS

[English](BETA.md) · [Alpha 5](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.8-alpha.5) · [Pruebas en la LG](PRUEBAS-LG.es.md) · [Hoja de ruta](../../PROYECTO.md)

**La 2.13.9 experimental está lista para pruebas en la TV.** La descarga pública sigue siendo Alpha 5 (2.13.8). El [informe de la nube y la suma del IPK](BETA-1-RESULTS.es.md) corresponden a la candidata. Anota la versión y los resultados antes de marcar una prueba como superada.

## En la LG CX

1. **Conserva la instalación.** Anota la versión actual, tema, perfil y preferencias del reproductor. Con el mismo gestor, actualiza `io.github.vbasilcowich.luna` con el IPK de prueba 2.13.9. Cancela si pide desinstalar o borrar datos. En dos aperturas revisa Acerca de, servidor, sesión, perfil, PIN si lo usas, idioma, diseño y ajustes del reproductor. Mantén intactos webOS, eARC y los módulos de audio.
2. **Cronometra tres arranques en frío.** Cierra del todo solo la app entre intentos. Mide desde OK en el icono hasta el primer movimiento visible del foco, incluido el logo. Anota cada tiempo. Prueba aparte salir a Inicio y volver durante la reproducción. Si dudas de si se cerró la app, anótalo como reanudación. Si las filas tardan, pulsa ↓ una vez al activarse la zona destacada. El foco debe avanzar una vez si llega una fila en 2,5 s. Repite con ↓ y después ↑. El foco debe quedarse en la navegación. Tras una espera mayor se vuelve a pulsar por diseño.
3. **Usa solo el mando.** Elige el segundo título, reproduce, pulsa Atrás dos veces y OK para reabrirlo. Repite desde una biblioteca y comprueba búsqueda y ajustes. Prueba el puntero, una película sin filas de episodios y una serie con episodios. Anota saltos, pérdidas de foco o salidas inesperadas.
4. **Reproduce durante al menos 30 minutos.** Prueba H.264/AAC y un título HEVC conocido con AC-3 o DD+. Pausa, salta, cambia audio y subtítulos, detén y reanuda. Prueba sin subtítulos, con SRT externo, texto integrado y ASS o PGS si tienes. Comprueba idioma visible, sincronía y audio después de un salto. Repite una escena conocida de Dolby Vision y Atmos.
5. **Compara la sesión activa de Jellyfin.** Anota la pista seleccionada y el método de cada muestra. Para probar la conversión, elige AAC explícitamente. En la ficha mantén pulsado OK sobre Reproducir para abrir **Reproducción avanzada** y elige una calidad de transcodificación para ese título. Busca la conversión de ambas pistas y vuelve a abrir con una pulsación corta de OK para comprobar la reproducción normal. Registra un remux si lo tienes. Evita cambiar ajustes globales de códecs. Copia solo los valores relevantes del panel.
6. **Audio opcional.** A volumen bajo compara muestras conocidas de DD+, DTS básico, DTS-HD y TrueHD con la configuración actual. Detén la prueba si hay ruido, silencio o cortes. Apunta por separado el indicador de la barra. Direct Play describe la entrega desde el servidor. El formato por eARC queda sin confirmar si no se identifica de forma independiente.

Si algo falla, apunta las teclas exactas y dónde ocurrió antes de repetir. Conserva la instalación. Reserva el primer inicio de sesión, el rechazo de credenciales, el servidor ausente y la reconexión para otro perfil o equipo de prueba. Un perfil lento puede aplazar el asistente hasta la siguiente apertura. Comprueba que al responder el servidor aparecen las preguntas pendientes y que, tras omitirlas, no vuelve a preguntar. Un perfil ya configurado debería ir directo a Inicio. Evita desconectar la red doméstica o invalidar una sesión que funcione.

`2.13.9 | versión anterior / gestor | datos conservados | arranques __ / __ / __ s | reanudación | mando | formato / pista / subtítulos | método en Jellyfin | barra | duración / sincronía | problema y pasos`

## Evidencia de Alpha 5

- El [propietario de una LG CX](TIEMPO-ARRANQUE.es.md#resultado-en-la-lg-cx) confirmó que la pantalla de carga funciona, que la app carga en menos de diez segundos y que Dolby Vision y Dolby Atmos funcionan sin retraso perceptible.
- Pasaron 1.649 pruebas de cliente y 261 comprobaciones de interfaz. La [actualización simulada](PERSISTENCIA.es.md) conservó la cuenta y las preferencias. El navegador no puede medir el arranque en frío de webOS ni identificar la señal de la barra.
- En la [prueba con filas vacías](TIEMPO-ARRANQUE.es.md#ipk-experimental-entregado), pulsar ↓ antes de que hubiera contenido podía requerir otra pulsación. Falta repetirlo en la TV y comprobar si el foco responde una vez que aparece la fila.

## Pruebas propuestas para Beta 1

| Prueba | Resultado esperado | Qué anotar |
| --- | --- | --- |
| [ ] Arranque y reanudación | Tres aperturas en frío con el mismo perfil guardado, cada una en menos de 10 s desde el icono hasta mover el foco. La reanudación funciona por separado. Sin pantalla negra persistente ni cambio de interfaz. | Los tres tiempos, el más lento, las filas disponibles y el resultado al reanudar |
| [ ] Instalación y datos | Inicio de sesión en una instalación limpia. Al actualizar sin desinstalar se conservan servidor, sesión válida, perfil, tema y preferencias del reproductor durante dos aperturas. El PIN sigue protegiendo el acceso. | Versión de partida, instalador y resultados con cuentas de prueba |
| [ ] Mando y recuperación | Inicio → Biblioteca → Ficha → Reproductor → Atrás. Probar una fila vacía, búsqueda, ajustes, servidor lento o ausente y reconexión. Se puede recuperar el control sin borrar datos. | Secuencia de teclas y pérdidas de foco o posición |
| [ ] Reproducción | Sesión prolongada con saltos, parada, reanudación y cambio de audio y subtítulos. Probar H.264/AAC y HEVC con AC-3 o DD+. Verificar Direct Play, remux y transcodificación en Jellyfin. Probar sin subtítulos, con SRT y con pistas integradas. | Método, salida de vídeo y audio, sincronía, subtítulos y errores por muestra |
| [ ] Publicación | Resolver bloqueos reproducibles de arranque, sesión, navegación y reproducción, pérdidas de datos y problemas de privacidad. Repetir las pruebas sobre la candidata y revisar el IPK. Publicar fuentes, avisos, suma y límites conocidos. | Revisión, ID, SHA-256, resultados e incidencias abiertas |

**Cobertura recomendada.** Repetir el recorrido en otra instalación, idealmente otra LG con webOS 5 y una biblioteca distinta. Para la instalación limpia conviene usar un equipo de prueba separado y conservar la instalación existente.

**Formatos opcionales.** TrueHD, DTS-HD MA, DTS:X y los perfiles concretos de Dolby Vision pueden seguir en pruebas. Para beta importa poder volver a una pista compatible. «Atmos» por sí solo no distingue TrueHD de DD+. Si la barra no identifica el formato recibido, queda sin confirmar. Consulta la [guía de audio](TRUEHD-WEBOS.es.md).

Usa la [plantilla de resultados](PRUEBAS-LG.es.md#7-comunicar-resultados). Incluye versión y pasos para reproducir el problema. Oculta direcciones, identificadores, enlaces de reproducción y credenciales.

# ¿Qué falta para publicar Mixfin Beta 1?

[English](BETA.md) · [Alpha 5](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.8-alpha.5) · [Pruebas en la LG](PRUEBAS-LG.es.md) · [Hoja de ruta](../../PROYECTO.md)

**Recomendamos mantener la 2.13.8 en alfa mientras se repiten los recorridos principales en una LG.** En una beta, otra persona debería poder instalar la app, iniciar sesión, elegir una película, verla y volver al día siguiente sin restablecer nada. Estos criterios son una propuesta. Anota la versión y los resultados antes de marcar una prueba como superada.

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

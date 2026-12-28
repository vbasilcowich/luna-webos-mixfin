# Mixfin para LG webOS

[English](README.md) · [Pruebas](LUNA.md) · [Hoja de ruta](PROYECTO.md) · [Cómo contribuir](CONTRIBUTING.md) · [Licencias y créditos](NOTICE.txt)

Mixfin es un cliente experimental de Jellyfin para televisores LG. Combina el reproductor y la navegación con mando de [Litefin](https://github.com/MoazSalem/litefin) con una adaptación del inicio, la biblioteca y las fichas de [Moonfin Smart TV](https://github.com/Moonfin-Client/Smart-TV). Es un proyecto independiente de la comunidad.

![Inicio con Bibliotecas seleccionado y contenido simulado](documentations/luna/Inicio.png)

| Biblioteca | Ficha |
| --- | --- |
| ![Cuadrícula de películas](documentations/luna/Biblioteca.png) | ![Controles y selección de pistas](documentations/luna/Ficha.png) |

Las capturas usan un servidor simulado y gráficos propios de prueba.

## Compilación

El primer objetivo es **webOS 5 en LG CX**. En el televisor aparecerá como **Luna CX Test**. La aplicación usa `io.github.vbasilcowich.luna` y un servicio de descubrimiento independiente. Se ha diseñado para convivir con Litefin. Falta validarlo en la TV.

Usa Node.js 24 y npm en una copia limpia. La tarea de empaquetado limpia las salidas anteriores, incluidos los IPK de la raíz del repositorio.

```sh
git clone https://github.com/vbasilcowich/luna-webos-mixfin.git
cd luna-webos-mixfin
npm ci
npm run package:webos-normal
```

El resultado es `Luna-CX-2.13.0-webOS-Normal.ipk`. La compilación no instala nada en la TV. Puedes [probarlo en Chromium](LUNA.md) sin conectar un televisor ni usar una cuenta de Jellyfin.

## Mando

- **Inicio**. Desde la primera fila, pulsa ↑ para ir al carrusel y otra vez ↑ para llegar a los accesos. Con el carrusel desactivado se llega directamente.
- **Accesos**. Usa ← y → para elegir y OK para abrir. Bibliotecas enfoca Mis contenidos o el lateral si la fila está oculta. ↓ o Atrás devuelve el foco al contenido.
- **Biblioteca**. Desplázate con las flechas, pulsa OK para abrir la ficha y Atrás para recuperar la tarjeta.
- **Ficha**. Elige las pistas de audio y subtítulos antes de reproducir. También puedes cambiarlas en el reproductor.

## Reproducción y límites

La reproducción directa depende del archivo, las pistas, el servidor y la TV. En Chromium se han probado la navegación, la negociación de pistas y el avance de vídeo H.264 con AAC. La suite general mantiene [incidencias conocidas](documentations/luna/RESULTADOS.md).

DTS se mantiene en Automático. Forzar DTS permite intentar reproducción directa con pistas DTS-HD. La etiqueta de la pista y el panel de Jellyfin no demuestran la señal que recibe la barra. **DTS-HD MA, el paso de audio y la salida de la barra siguen sin verificar.** Ante silencio, elige una pista compatible o desactiva DTS.

## Créditos

Gracias a los equipos de [Litefin](https://github.com/MoazSalem/litefin/tree/4393e0c7af01b5dc1467c954eb3832bda5963684), [Moonfin](https://github.com/Moonfin-Client/Smart-TV/tree/a678aa24e5939cba70d5d9571fe0dee322d38838) y Jellyfin. Las aportaciones de Mixfin se publican bajo [MPL 2.0](LICENSE). Consulta [avisos y condiciones de terceros](NOTICE.txt) y el [README original de Litefin](README.Litefin.md).

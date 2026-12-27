# Luna CX Test

Cliente experimental y no oficial de Jellyfin para LG webOS 5. Se basa en [Litefin](https://github.com/MoazSalem/litefin/tree/4393e0c7af01b5dc1467c954eb3832bda5963684) y adapta el diseño de [Moonfin Smart TV](https://github.com/Moonfin-Client/Smart-TV/tree/a678aa24e5939cba70d5d9571fe0dee322d38838) al sistema de foco de Litefin. Conserva su reproductor. La identidad propia de la aplicación es `io.github.vbasilcowich.luna`.

[Decisiones, pruebas y límites](LUNA.md) · [Tablero](PROYECTO.md) · [Avisos](NOTICE.txt) · [MPL 2.0](LICENSE) · [README original](README.Litefin.md)

![Inicio de Luna con datos simulados](documentations/luna/Inicio.png)

[Ver biblioteca](documentations/luna/Biblioteca.png) · [Ver ficha](documentations/luna/Ficha.png)

## Compilación

Con Node 24, desde una copia limpia, ejecutar `npm ci` y `npm run package:webos-normal`. El empaquetado limpia la salida anterior y genera `Luna-CX-2.13.0-webOS-Normal.ipk`. La compilación no toca la TV. Cualquier instalación requiere consentimiento previo.

## Uso con mando

Desde la primera fila, ↑ enfoca el carrusel y otra ↑ la barra superior. Si el carrusel está desactivado se llega directamente a la barra. ← y → cambian de destino. OK abre la selección. Bibliotecas vuelve a Mis contenidos o al lateral si se ha ocultado la fila. ↓ o Atrás desde la barra devuelve el foco al contenido. En la biblioteca, OK abre la ficha y Atrás recupera la tarjeta. Audio y Subtítulos se eligen desde la ficha o el menú del reproductor.

## Sonido

DTS se mantiene en Automático. En Ajustes → Reproductor, forzar DTS permite ensayar Direct Play con DTS-HD si la cadena lo admite. El perfil, la etiqueta de la pista y el panel del servidor por sí solos no confirman DTS-HD MA ni la señal recibida por la barra.

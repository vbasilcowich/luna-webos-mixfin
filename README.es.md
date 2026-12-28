<p align="center">
  <img src="assets/luna-130.png" alt="Icono de Mixfin" width="112" height="112">
</p>

# Mixfin para LG webOS

[English](README.md) · [Pruebas](LUNA.md) · [Galería](documentations/mixfin/README.md) · [Hoja de ruta](PROYECTO.md) · [Cómo contribuir](CONTRIBUTING.md)

Mixfin es un cliente experimental de Jellyfin para televisores LG. El paquete Normal combina la interfaz de [Moonfin Smart TV](https://github.com/Moonfin-Client/Smart-TV) con el reproductor de vídeo de [Litefin](https://github.com/MoazSalem/litefin). Es un proyecto independiente orientado a LG CX con webOS 5. Falta validarlo en un televisor físico.

**[Descargar Alpha 1 con el nuevo icono (.ipk)](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.0-alpha.1/Mixfin-2.13.0-webOS5-44096271.ipk)** · [Instalación en LG y guía de pruebas](documentations/mixfin/PRUEBAS-LG.es.md)

Elige `Mixfin-2.13.0-webOS5-44096271.ipk` en la [prerelease](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.0-alpha.1). Mixfin se instala por separado de Litefin. Comparte identificador con Luna CX Test y conserva la versión interna 2.13.0 de la primera compilación.

## Identidad de Mixfin

La rama principal muestra el símbolo de Mixfin al arrancar, iniciar sesión, elegir perfil y configurar la interfaz. El asistente conserva los pasos de diseño y las vistas previas con el mando. En el último paso puedes probar **Mixfin** (azul y violeta), **Laguna** (verde mar) y **Cobre** (ámbar), además de los cuatro temas anteriores. También puedes cambiarlos en Ajustes → Apariencia. Las preferencias explícitas se conservan.

El [informe visual](documentations/mixfin/IDENTIDAD.es.md) incluye las capturas de esta revisión. La Alpha 1 enlazada arriba lleva la M en el lanzador y la pantalla de acceso anterior.

![Acceso a Mixfin con un servidor de prueba](documentations/mixfin/identity/Welcome.png)

![Inicio de Mixfin con contenido de prueba](documentations/mixfin/identity/Home.png)

| Personalización | Reproducción |
| --- | --- |
| ![Asistente con vista previa](documentations/mixfin/identity/ThemeOptions.png) | ![Ficha con las pistas seleccionadas](documentations/mixfin/Selected.png) |
| ![Ajustes](documentations/mixfin/identity/Mixfin.png) | ![Ajustes del reproductor de Litefin](documentations/mixfin/identity/Litefin.png) |

Las capturas proceden de Chromium con un servidor simulado y gráficos propios de prueba. En la [galería](documentations/mixfin/README.md) puedes comparar los diez diseños de ficha, los seis carruseles y las tres vistas de biblioteca de vídeo.

## Compilación

Usa Linux con Node.js 24, npm, Git y tar. La primera compilación descarga una revisión fija de Moonfin y sus dependencias. Puede tardar varios minutos. La tarea limpia las salidas anteriores, incluidos los IPK de la raíz del repositorio.

```sh
git clone https://github.com/vbasilcowich/luna-webos-mixfin.git
cd luna-webos-mixfin
npm ci
npm run package:webos-normal
```

El resultado es `Luna-CX-2.13.0-webOS-Normal.ipk`. En el menú aparecerá **Mixfin**. Conserva el identificador de Luna CX Test, `io.github.vbasilcowich.luna`. Las dos versiones de prueba comparten ese espacio. Litefin tiene otro identificador. Compilar no instala nada.

## Uso con mando

1. Inicia sesión en Jellyfin. En el asistente, usa ↑ y ↓ para previsualizar, OK para elegir y Atrás dos veces para omitir. Si vienes de Luna CX Test, puede que debas identificarte de nuevo.
2. En **Ajustes → Apariencia** configura navegación, filas, tarjetas, temas, destacados, biblioteca, fichas y salvapantallas. Algunas opciones dependen del servidor o de complementos.
3. En la ficha Frost, pulsa ↑ desde Reproducir y después → para acceder al selector de audio. Debajo está el selector de subtítulos. Vuelve a Reproducir y pulsa OK. Atrás regresa a la pantalla previa.
4. En **Ajustes → Reproducción → Reproductor** encontrarás las opciones de Litefin, incluido DTS. También puedes abrir los ajustes de subtítulos y los controles en pantalla.
5. Si falla el arranque de WebGL, queda disponible la interfaz anterior basada en Litefin. El botón rojo durante el arranque permite seleccionarla manualmente. Tiene su propio inicio de sesión.

Los estilos originales, los complementos y los créditos conservan sus nombres. La integración de vídeo está diseñada para Jellyfin. Quedan por validar otras integraciones, las sesiones compartidas, los servicios externos y el mando físico.

## Audio y vídeo

DTS se mantiene en Automático. Activarlo manualmente permite intentar reproducción directa con pistas DTS-HD. Jellyfin puede cambiar el contenedor o transcodificar. **DTS-HD MA, el paso de audio y la señal de la barra siguen sin verificar.** Ante silencio, elige una pista compatible o desactiva DTS.

## Créditos

Gracias a los equipos de [Litefin](https://github.com/MoazSalem/litefin/tree/4393e0c7af01b5dc1467c954eb3832bda5963684), [Moonfin](https://github.com/Moonfin-Client/Smart-TV/tree/a678aa24e5939cba70d5d9571fe0dee322d38838), Jellyfin, SolidTV, SolidJS y LightningJS. Mixfin publica sus contribuciones bajo [MPL 2.0](LICENSE). Consulta los [avisos](NOTICE.txt), las [condiciones de terceros](licenses/README.md) y el [README original de Litefin](README.Litefin.md). Las imágenes de Moonfin y las capturas que las incluyen se distribuyen bajo [CC BY-SA 4.0](licenses/Jellyfin-UX-CC-BY-SA-4.0.txt).

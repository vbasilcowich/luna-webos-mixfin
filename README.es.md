<p align="center">
  <img src="assets/luna-130.png" alt="Icono de Mixfin" width="112" height="112">
</p>

# Mixfin para LG webOS

[English](README.md) · [Pruebas](LUNA.md) · [Galería](documentations/mixfin/README.md) · [Hoja de ruta](PROYECTO.md) · [Cómo contribuir](CONTRIBUTING.md)

Mixfin es un fork independiente de [Litefin](https://github.com/MoazSalem/litefin) con integraciones visuales de [Moonfin Smart TV](https://github.com/Moonfin-Client/Smart-TV). Es un cliente experimental de Jellyfin para televisores LG, orientado a la serie CX con webOS 5.

**[Descargar Alpha 5 para webOS 5 (.ipk)](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.8-alpha.5/Mixfin-2.13.8-Alpha-5-webOS5.ipk)** · [Notas de la versión](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.8-alpha.5) · [SHA-256](https://github.com/vbasilcowich/luna-webos-mixfin/releases/download/v2.13.8-alpha.5/SHA256SUMS) · [Instalación y pruebas](documentations/mixfin/PRUEBAS-LG.es.md)

**Pruebas previas a Beta 1** · Esta rama genera la 2.13.9. Consulta los [resultados](documentations/mixfin/BETA-1-RESULTS.es.md) y la [lista de pruebas en LG](documentations/mixfin/BETA.es.md). La descarga publicada sigue siendo Alpha 5.

## Alpha 5 · 2.13.8

El [propietario de una LG CX](documentations/mixfin/TIEMPO-ARRANQUE.es.md#resultado-en-la-lg-cx) confirmó que la pantalla de carga aparece correctamente, la aplicación carga **en menos de diez segundos** y Dolby Vision y Dolby Atmos funcionan sin retraso perceptible. El [formato recibido por la barra](documentations/mixfin/TRUEHD-WEBOS.es.md) sigue sin confirmar. Consulta la [propuesta para Beta 1](documentations/mixfin/BETA.es.md).

<img src="assets/mixfin/splash.png" alt="Pantalla de carga con el logo de Mixfin y tres puntos" width="640">

- En cada arranque se abre la [misma interfaz personalizable](documentations/mixfin/ARRANQUE.es.md). La [pantalla de carga](documentations/mixfin/CARGA.es.md) aparece antes de ejecutar los scripts externos. Si falla un script esencial o se pierde el contexto principal de WebGL durante la carga, OK permite reintentar.
- La lectura en paralelo del perfil, la reducción de consultas repetidas al servidor y una sola lectura de la caché de Inicio acortan la espera. El reproductor y los códecs de audio y vídeo se mantienen como en Alpha 4.
- **Actualiza sin desinstalar**, con el mismo gestor y el ID `io.github.vbasilcowich.luna`. Conserva los datos. Si ya probaste la 2.13.8 experimental, tienes el mismo IPK. Consulta los [resultados de la actualización](documentations/mixfin/PERSISTENCIA.es.md).

Ajustes → Acerca de enlaza al repositorio de Mixfin, las incidencias, las licencias y el [aviso de privacidad](PRIVACY.es.md).

## Identidad de Mixfin

Mixfin muestra su símbolo al arrancar, iniciar sesión, elegir perfil y configurar la interfaz. El asistente conserva los pasos de diseño y las vistas previas con el mando. En el último paso puedes probar **Mixfin** (azul y violeta), **Laguna** (verde mar) y **Cobre** (ámbar), además de los cuatro temas anteriores. También puedes cambiarlos en Ajustes → Apariencia. Las preferencias explícitas se conservan.

El [informe visual](documentations/mixfin/IDENTIDAD.es.md) incluye las capturas de esta revisión.

![Acceso a Mixfin con un servidor de prueba](documentations/mixfin/identity/Welcome.png)

![Inicio de Mixfin con contenido de prueba](documentations/mixfin/identity/Home.png)

| Personalización | Reproducción |
| --- | --- |
| ![Asistente con vista previa](documentations/mixfin/identity/ThemeOptions.png) | ![Ficha con las pistas seleccionadas](documentations/mixfin/Selected.png) |
| ![Ajustes](documentations/mixfin/identity/Mixfin.png) | ![Ajustes del reproductor de Mixfin](documentations/mixfin/identity/Player.png) |

Las capturas proceden de Chromium con un servidor simulado y gráficos propios de prueba. En la [galería](documentations/mixfin/README.md) puedes comparar los diez diseños de ficha, los seis carruseles y las tres vistas de biblioteca de vídeo.

## Compilación de la rama experimental

Usa Linux con Node.js 24, npm, Git y tar. La primera compilación descarga una revisión fija de Moonfin y sus dependencias. Puede tardar varios minutos. La tarea limpia las salidas anteriores, incluidos los IPK de la raíz del repositorio.

```sh
git clone --branch experimental/webos-playback https://github.com/vbasilcowich/luna-webos-mixfin.git
cd luna-webos-mixfin
npm ci
npm run package:webos-normal
```

El resultado es `Mixfin-2.13.9-webOS-Normal.ipk`. El ID sigue siendo `io.github.vbasilcowich.luna`. Compilar no instala nada en la TV.

## Uso con mando

1. Inicia sesión en Jellyfin. En el asistente, usa ↑ y ↓ para previsualizar, OK para elegir y Atrás dos veces para omitir. Si vienes de Luna CX Test, puede que debas identificarte de nuevo.
2. En **Ajustes → Apariencia** configura navegación, filas, tarjetas, temas, destacados, biblioteca, fichas y salvapantallas. Algunas opciones dependen del servidor o de complementos.
3. En la ficha Frost, pulsa ↑ desde Reproducir y después → para acceder al selector de audio. Debajo está el selector de subtítulos. Vuelve a Reproducir y pulsa OK. Atrás regresa a la pantalla previa.
4. En **Ajustes → Reproducción → Reproductor** encontrarás las opciones de vídeo y audio, incluido DTS. También puedes abrir los ajustes de subtítulos y los controles en pantalla.

La integración de vídeo está diseñada para Jellyfin. Quedan por validar otras integraciones, las sesiones compartidas, los servicios externos y el mando físico.

## Audio y vídeo

DTS se mantiene en Automático. Activarlo manualmente permite intentar reproducción directa con pistas DTS-HD. Jellyfin puede cambiar el contenedor o transcodificar. **DTS-HD MA, el paso de audio y la señal de la barra siguen sin verificar.** Ante silencio, elige una pista compatible o desactiva DTS.

## Créditos

Gracias a los equipos de [Litefin](https://github.com/MoazSalem/litefin/tree/4393e0c7af01b5dc1467c954eb3832bda5963684), [Moonfin](https://github.com/Moonfin-Client/Smart-TV/tree/a678aa24e5939cba70d5d9571fe0dee322d38838), Jellyfin, SolidTV, SolidJS y LightningJS. Mixfin publica sus contribuciones bajo [MPL 2.0](LICENSE). Consulta los [avisos](NOTICE.txt), las [condiciones de terceros](licenses/README.md) y el [README original de Litefin](https://github.com/MoazSalem/litefin/blob/4393e0c7af01b5dc1467c954eb3832bda5963684/README.md). Las imágenes de Moonfin y las capturas que las incluyen se distribuyen bajo [CC BY-SA 4.0](licenses/Jellyfin-UX-CC-BY-SA-4.0.txt).

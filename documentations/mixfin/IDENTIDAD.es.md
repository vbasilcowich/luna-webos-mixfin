# La identidad de Mixfin en webOS

[English](BRANDING.md) · [Guía de Alpha 5](PRUEBAS-LG.es.md) · [Pruebas para beta](BETA.es.md)

El símbolo de las dos aletas y el triángulo de reproducción identifica el lanzador, la carga, el acceso, los perfiles y el salvapantallas. El fondo de ondas se dibuja a partir de una textura estática. La barra superior clásica muestra el nombre junto al avatar en Inicio cuando hay espacio suficiente. La marca no recibe el foco y no se superpone al vídeo.

| Arranque | Acceso sin cuentas guardadas |
| --- | --- |
| ![Arranque](identity/Boot.png) | ![Acceso](identity/Welcome.png) |
| **Selección de perfil** | **Inicio** |
| ![Perfiles ficticios](identity/Profiles.png) | ![Inicio](identity/Home.png) |

Las capturas del acceso alternativo son históricas. Desde la 2.13.4 se abre siempre la [interfaz personalizable](ARRANQUE.es.md).

## Acerca de Mixfin en Alpha 4

La [revisión experimental 62928ba4](https://github.com/vbasilcowich/luna-webos-mixfin/commit/62928ba46112d6011247dc20592d16bd77aae9b0) identifica el cliente, el reproductor y el servicio de descubrimiento como Mixfin. Conserva el ID de webOS, los perfiles y las claves de preferencias. En **Ajustes → Acerca de → Legal** se explica la procedencia del código. Los avisos completos se distribuyen en el IPK. La [publicación de Alpha 4](https://github.com/vbasilcowich/luna-webos-mixfin/releases/tag/v2.13.3-alpha.4) incluye estos cambios. Las cuatro capturas de esta sección proceden del IPK 2.13.3 con una biblioteca ficticia.

| Versión de Mixfin | Código fuente |
| --- | --- |
| ![Versión en la interfaz principal](identity/About.png) | ![QR del repositorio de Mixfin](identity/QR-Source.png) |
| **Procedencia** | **Interfaz alternativa** |
| ![Créditos en la sección legal](identity/Origins.png) | ![Recursos de Mixfin en la interfaz alternativa](identity/AboutFallback.png) |

### Comprobaciones en la nube

- Se extrajo el IPK y se verificaron los manifiestos, las licencias, las imágenes y 96 catálogos de traducción. El inventario conservó las 37 rutas revisadas y los 210 controles de apariencia. De 281 ajustes ajenos al reproductor se conservaron 277. Se retiraron dos enlaces promocionales. Las dos opciones ausentes de la cuenta ya se habían excluido antes.
- En Chromium, con datos ficticios, se navegó con las flechas, se abrieron los diálogos de ambas interfaces y se decodificaron los ocho QR de las capturas. Conducen al repositorio, incidencias, avisos y privacidad de Mixfin.
- El servidor simulado recibió una única identidad, `Mixfin for webOS 2.13.3`, durante la prueba de negociación de TrueHD. Se comprobó también el paso de las pistas de audio y subtítulos al reproductor. Falta comprobar la sesión en un Jellyfin real, la TV y el audio por eARC.
- Pasaron 1.632 pruebas del cliente y 261 comprobaciones de la interfaz. ESLint mostró los mismos cuatro errores y tres avisos que en Alpha 3. El comprobador de idiomas sigue señalando claves sin traducir o ausentes en algunos idiomas.

## Por qué aparece tu servidor al abrir Mixfin

Alpha 1 conservaba el acceso de Moonfin con su logotipo. La revisión de Mixfin cambia la presentación y mantiene el descubrimiento automático. Al entrar en la lista, la interfaz consulta información pública de servidores en la red local. Jellyfin puede devolver su nombre sin que hayas iniciado sesión. Esto permite elegir el servidor sin escribir su dirección. El acceso a la cuenta va por separado.

| Servidor de prueba descubierto | Acceso alternativo con el botón rojo durante la carga |
| --- | --- |
| ![Jellyfin ficticio antes de iniciar sesión](identity/Discovered.png) | ![Acceso alternativo](identity/Alternate.png) |

## El asistente y los siete temas

En un perfil nuevo, avanza con → y OK para pasar al siguiente paso. Usa ↑ y ↓ para explorar y OK para elegir. El último paso permite cambiar el tema y conserva el apartado de idiomas. Puedes volver a cambiarlo desde **Ajustes → Apariencia → Tema**. La selección de un tema se guarda en la configuración del cliente.

| Paso inicial | Último paso |
| --- | --- |
| ![Controles y primera vista previa](identity/Setup.png) | ![Temas del asistente](identity/ThemeOptions.png) |
| **Laguna** | **Cobre** |
| ![Vista previa verde mar](identity/Theme-mixfin_laguna.png) | ![Vista previa ámbar](identity/Theme-mixfin_cobre.png) |

Mixfin es el nuevo valor predeterminado para perfiles que no tienen un tema explícito. Laguna usa tonos verde mar y Cobre combina ámbar y ciruela. Moonfin, Neon Pulse, Glass y 8-bit Hero conservan sus identificadores. Si el perfil ya había elegido uno, se mantiene esa selección. La sincronización con el complemento de un servidor real queda pendiente de prueba.

| Mixfin | Laguna |
| --- | --- |
| ![Paleta Mixfin](identity/Mixfin.png) | ![Paleta Laguna](identity/Laguna.png) |
| **Cobre** | **Créditos en Acerca de** |
| ![Paleta Cobre](identity/Cobre.png) | ![Versión y procedencia](identity/About.png) |
| **Ajustes de vídeo de Mixfin** | **Salvapantallas** |
| ![Panel original con el símbolo de Mixfin](identity/Player.png) | ![Salvapantallas](identity/Saver.png) |

## Alcance

La [capa visual](../../integration/identity.patch) se aplica al compilar. El [código de las paletas](../../integration/moonfin/themes.js) reutiliza el formato de temas existente. Los nombres de los servicios, las opciones de estilo originales y los [créditos](../../NOTICE.txt) siguen identificando los proyectos de origen. El título de las páginas webOS y el encabezado del panel de ajustes cambian de aspecto. El reproductor, el intercambio de pistas y las decisiones de reproducción conservan la implementación de Alpha 1.

Las capturas proceden de Chromium con WebGL por software y una biblioteca ficticia. La prueba de arranque retiene temporalmente la carga del paquete JavaScript para que la pantalla inicial sea observable. El entorno de escritorio no reproduce el rendimiento del televisor ni su salida de audio. Consulta [compilación y pruebas](../../LUNA.md) y [licencias](../../licenses/README.md). Capturas bajo [CC BY-SA 4.0](../../licenses/Jellyfin-UX-CC-BY-SA-4.0.txt), con elementos de Mixfin, Moonfin, Litefin y Jellyfin UX.

## Pruebas de esta revisión

El IPK de prueba se compiló desde [41a84432](https://github.com/vbasilcowich/luna-webos-mixfin/tree/41a844322d6bb79077c2be54d1e0778624656f4e). Sigue usando `io.github.vbasilcowich.luna` y la versión 2.13.0. Comparte identidad de paquete con Alpha 1 y se mantiene separado de Litefin. La publicación Alpha 1 conserva su IPK anterior.

SHA-256 de `Mixfin-2.13.0-webOS5-41a84432.ipk`
`46f9de2a2d7bc89a2bf4939b7ee56571cc3f0a8bee1e5821bf63720781290c9a`

| Comprobación en la nube | Resultado |
| --- | --- |
| Arranque, acceso alternativo y descubrimiento | El botón rojo abrió el acceso alternativo con el título de Mixfin. Un servidor simulado apareció al responder a `GET /System/Info/Public` sin usuario activo, cookie ni cabeceras de autenticación en esa petición. |
| Mando simulado | Se completaron los seis pasos, se guardó el tema y se volvió a Inicio. También se comprobó omitir el asistente, mostrar el selector de perfil y salir del salvapantallas. |
| Inventario de la interfaz | 37/37 rutas externas al reproductor y 210/210 filas de apariencia. Continúan las dos exclusiones anteriores de ajustes de cuenta, certificados inseguros y renovación del modo desarrollador. |
| Interfaz y pruebas específicas | 261/261 comprobaciones de interfaz y 233/233 pruebas específicas. Dos comprobaciones visuales que daban por supuesto el color de Moonfin ahora comprueban esa paleta explícitamente y también la nueva predeterminada. |
| Vídeo y pistas | El MP4 H.264/AAC sintético avanzó en Chromium con una petición directa. La selección de audio 2 y subtítulo 3 llegó a la petición de reproducción, seguida de una solicitud estática de MKV con DTS habilitado en el perfil simulado. |
| Paquete extraído | Se verificaron manifiesto, fuentes, licencias, recursos e idiomas. Pasaron el análisis sintáctico 133 scripts de interfaz como ES5 y 59 de la aplicación como ES2018. |
| Suite general de Node | 1548 de 1582 pasaron, con 18 fallos y 16 cancelaciones. Coinciden los 34 puntos afectados con la referencia anterior, incluidos casos de sesiones webOS, reproductor HTML, Tizen y complementos. La suite sigue pendiente de corrección. |

Las pruebas de vídeo sin capturas enviaban órdenes durante las transiciones y agotaron el tiempo de espera. Tras aplicar las mismas pausas del simulador con y sin capturas, ambas pasaron con el mismo IPK. El arranque, el acceso alternativo y el descubrimiento se capturaron en el paquete final. El resto de imágenes procede de la compilación anterior de esta misma interfaz. Al comparar los paquetes extraídos, solo cambiaron la referencia a las fuentes y dos archivos JavaScript de Litefin por los títulos de página.

Quedan por verificar en el equipo real el mando, el rendimiento de webOS 5, el almacenamiento persistente, el acceso al servidor y la salida HDMI. La simulación no acredita decodificación ni passthrough de DTS, DTS-HD, DTS-HD MA, DD+ o TrueHD en el televisor o la barra.

# La identidad de Mixfin en webOS

El símbolo de las dos aletas y el triángulo de reproducción identifica el lanzador, la carga, el acceso, los perfiles y el salvapantallas. El fondo de ondas se dibuja a partir de una textura estática. La barra superior clásica muestra el nombre junto al avatar en Inicio cuando hay espacio suficiente. La marca no recibe el foco y no se superpone al vídeo.

| Arranque | Acceso sin cuentas guardadas |
| --- | --- |
| ![Arranque](identity/Boot.png) | ![Acceso](identity/Welcome.png) |
| **Selección de perfil** | **Inicio** |
| ![Perfiles ficticios](identity/Profiles.png) | ![Inicio](identity/Home.png) |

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
| **Ajustes de vídeo de Litefin** | **Salvapantallas** |
| ![Panel original con el símbolo de Mixfin](identity/Litefin.png) | ![Salvapantallas](identity/Saver.png) |

## Alcance

La [capa visual](../../integration/identity.patch) se aplica al compilar. El [código de las paletas](../../integration/moonfin/themes.js) reutiliza el formato de temas existente. Los nombres de los servicios, las opciones de estilo originales y los [créditos](../../NOTICE.txt) siguen identificando los proyectos de origen. El título de las páginas webOS y el encabezado del panel de ajustes cambian de aspecto. El reproductor, el intercambio de pistas y las decisiones de reproducción conservan la implementación de Alpha 1.

Las capturas proceden de Chromium con WebGL por software y una biblioteca ficticia. La prueba de arranque retiene temporalmente la carga del paquete JavaScript para que la pantalla inicial sea observable. El entorno de escritorio no reproduce el rendimiento del televisor ni su salida de audio. Consulta [compilación y pruebas](../../LUNA.md) y [licencias](../../licenses/README.md). Capturas bajo [CC BY-SA 4.0](../../licenses/Jellyfin-UX-CC-BY-SA-4.0.txt), con elementos de Mixfin, Moonfin, Litefin y Jellyfin UX.

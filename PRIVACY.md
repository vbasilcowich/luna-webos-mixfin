# Mixfin · Privacidad

Mixfin es un cliente independiente de Jellyfin para LG webOS. Este aviso describe la compilación experimental de este repositorio.

- **En el televisor** se guardan las direcciones de servidores, los perfiles, las sesiones y las preferencias. El descubrimiento puede enviar consultas por la red local y recordar servidores recientes. El reproductor recibe los datos de sesión en memoria. La interfaz alternativa gestiona sus propios perfiles.
- **En tu servidor** se procesan las solicitudes de acceso, las consultas de la biblioteca, la identificación del cliente y del dispositivo, las capacidades de reproducción y el progreso. El administrador del servidor determina cómo se conservan los registros.
- **Servicios externos**. La comprobación de versiones consulta GitHub. Las carátulas, los temas, las integraciones, la sincronización y los complementos pueden generar solicitudes a terceros según su configuración. Al abrir un enlace o escanear un QR, el navegador se conecta al destino indicado.
- **Diagnósticos**. Los informes pueden contener detalles del dispositivo, del servidor y de los archivos. Revisa los datos antes de enviarlos al servidor. En las incidencias públicas omite direcciones privadas, usuarios, credenciales, cabeceras, códigos y enlaces de reproducción.
- **Control de datos**. Cierra las sesiones y elimina los perfiles guardados antes de ceder el dispositivo. Para revocar el acceso al servidor, revisa los dispositivos autorizados en Jellyfin. Borrar los datos locales también elimina preferencias.

[Proyecto e incidencias](https://github.com/vbasilcowich/luna-webos-mixfin/issues) · [Procedencia y licencias](NOTICE.txt)

## Privacy

Mixfin is an independent Jellyfin client for LG webOS. This notice covers the experimental build in this repository.

The TV stores server addresses, profiles, sessions and preferences. Discovery can send requests on your local network and remember recent servers. The player receives session details in memory. The fallback interface has its own profile store.

Your server processes sign-in, library requests, client and device identity, playback capabilities and viewing progress. Its administrator controls log retention. Update checks contact GitHub. Artwork, themes, integrations, synchronization and plugins can contact third parties, depending on your settings. Opening links or scanning QR codes contacts the displayed destination.

Diagnostic reports may include device, server and media details. Review them before sending them to your server. Keep private addresses, usernames, credentials, headers, codes and playback URLs out of public issues. Before handing over your device, sign out and remove saved profiles. Review authorized devices in Jellyfin to revoke access. Clearing local app data also removes preferences.

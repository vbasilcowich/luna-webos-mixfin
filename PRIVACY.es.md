# Mixfin · Privacidad

[English](PRIVACY.md)

Mixfin es un cliente independiente de Jellyfin para LG webOS. Este aviso describe la compilación experimental de este repositorio.

- **En el televisor** se guardan las direcciones de servidores, los perfiles, las sesiones y las preferencias. El descubrimiento puede enviar consultas por la red local y recordar servidores recientes. El reproductor recibe los datos de sesión en memoria. Hasta Alpha 4 se podía acceder a otra interfaz con sus propios perfiles. Los datos antiguos pueden permanecer en el dispositivo.
- **En tu servidor** se procesan las solicitudes de acceso, las consultas de la biblioteca, la identificación del cliente y del dispositivo, las capacidades de reproducción y el progreso. El administrador del servidor determina cómo se conservan los registros.
- **Servicios externos**. La comprobación de versiones consulta GitHub. Las carátulas, los temas, las integraciones, la sincronización y los complementos pueden generar solicitudes a terceros según su configuración. Al abrir un enlace o escanear un QR, el navegador se conecta al destino indicado.
- **Diagnósticos**. Los informes pueden contener detalles del dispositivo, del servidor y de los archivos. Revisa los datos antes de enviarlos al servidor. En las incidencias públicas omite direcciones privadas, usuarios, credenciales, cabeceras, códigos y enlaces de reproducción.
- **Control de datos**. Cierra las sesiones y elimina los perfiles guardados antes de ceder el dispositivo. Para revocar el acceso al servidor, revisa los dispositivos autorizados en Jellyfin. Borrar los datos locales también elimina preferencias.

[Proyecto e incidencias](https://github.com/vbasilcowich/luna-webos-mixfin/issues) · [Procedencia y licencias](NOTICE.txt)

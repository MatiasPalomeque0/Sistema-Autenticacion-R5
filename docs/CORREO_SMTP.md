# Correo de pruebas local

R5 utiliza un transporte SMTP local configurable mediante `SMTP_HOST`, `SMTP_PORT` y `SMTP_FROM`; por defecto apunta a `127.0.0.1:2525` y no intenta conectar servicios públicos. Durante la recertificación se levantó un servidor SMTP temporal en loopback, se capturaron los mensajes y se verificaron los tokens de verificación y recuperación. El servidor temporal se cerró al finalizar.

Los tokens se generan con `randomBytes`, se almacenan únicamente como SHA-256 en `auth_challenges`, expiran y se consumen una sola vez. Las respuestas públicas de solicitud son genéricas para evitar enumeración. Para producción debe configurarse un SMTP autenticado mediante variables protegidas; la captura local no constituye certificación de entrega productiva.

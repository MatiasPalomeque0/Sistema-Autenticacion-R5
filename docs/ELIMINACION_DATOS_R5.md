# Instrucciones de eliminación de datos — Sistema de Autenticación R5

## Solicitud

La persona puede solicitar la eliminación de su cuenta y de las asociaciones OAuth indicando el correo o identificador de la cuenta al responsable de la instalación. No debe enviar contraseñas, tokens ni secretos del proveedor.

## Tratamiento local

En la instalación educativa, el responsable verifica la identidad de la solicitud y elimina la cuenta y sus relaciones asociadas mediante las operaciones administrativas del backend. Las claves foráneas eliminan las asociaciones OAuth y sesiones relacionadas; los registros de auditoría se conservan únicamente cuando resulte necesario para seguridad y trazabilidad.

## Confirmación

Una vez completada la operación, se revocan las sesiones activas y se confirma la eliminación por el canal utilizado para la solicitud. Las solicitudes no se procesan automáticamente desde una URL pública hasta que exista un endpoint HTTPS y un procedimiento de verificación configurado.

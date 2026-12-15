# Roles y sesiones del R5

La migración `database/migrations/002_seguridad_y_administracion.sql` agrega un rol persistido (`usuario` o `administrador`), el estado activo de la cuenta, sesiones revocables y el historial de auditoría. Es idempotente y no elimina usuarios ni relaciones OAuth.

Cuando `SESSION_STORE=database`, cada JWT emitido se registra por su `jti`. El middleware comprueba firma, emisor, audiencia, expiración, existencia de la sesión, estado revocado y estado activo del usuario. El cierre de sesión revoca solamente el `jti` de la cookie actual; el cambio de contraseña revoca las sesiones restantes del usuario.

El panel `/api/admin` exige autenticación y el rol leído desde MySQL. Ocultar controles en React no es una medida de seguridad: todas las operaciones vuelven a verificarse en el backend. Las acciones de rol y estado escriben un registro sin contraseñas, tokens ni hashes.

La migración debe ejecutarse primero sobre una copia aislada y luego sobre la instancia local con una cuenta administrativa. Nunca se debe aplicar sobre Aiven sin una autorización independiente.

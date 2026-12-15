# Migraciones de R5

Las migraciones se ejecutan en orden sobre una copia aislada y luego sobre la instancia local autorizada. `002_seguridad_y_administracion.sql` no contiene datos personales ni credenciales. Antes de aplicarla se debe obtener un respaldo administrativo de `sistema_usuarios_r5`, comprobar que el usuario de la aplicación tenga permisos sobre las nuevas tablas y verificar los conteos de `users` y `oauth_accounts`.

La migración no se ejecuta automáticamente al iniciar el servidor ni se aplica contra Aiven. Si el usuario SQL de la aplicación no tiene permisos, la API continúa devolviendo errores controlados y no intenta elevar privilegios.

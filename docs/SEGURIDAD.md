# Seguridad de R5

## Controles implementados en Fase B

- Validación reutilizable de registro y login.
- Longitud máxima de contraseña de 128 caracteres para evitar ambigüedades de bcrypt.
- SQL parametrizado y repositorios separados.
- Eliminación de `password_hash` de la respuesta de `/api/users/me`.
- Cookies HTTP-only, SameSite y Secure configurable.
- JWT HS256 explícito con issuer, audience, expiración y `jti`.
- Revocación temporal de JWT durante la vida del proceso.
- State OAuth firmado con HMAC, expiración y consumo único en memoria.
- Rutas de retorno restringidas a rutas internas.
- Nonce para Google OIDC.
- PKCE en los adaptadores que lo utilizan.
- Timeout de 8 segundos para llamadas externas.
- Rate limiting general, de login, registro y OAuth.
- Cabeceras de seguridad básicas.
- CORS con orígenes explícitos.
- Errores externos sin incluir tokens ni respuestas confidenciales.

## Limitaciones conocidas

### Limitador de autenticación externa

Las rutas `/api/auth/oauth/:provider` utilizan un límite de **30 solicitudes por IP cada 15 minutos**. El contador se almacena en un `Map` en memoria del proceso del backend; no se persiste en MySQL ni se comparte entre instancias. Al superar el límite se conserva la respuesta HTTP 302 hacia la variante educativa que inició el flujo, con `oauth=error`, `reason=rate_limited`, `retryAfter` y la cabecera `Retry-After`. La interfaz muestra el mensaje y el tiempo aproximado restante, evitando dejar al usuario ante una respuesta JSON.

El contador no tiene un endpoint de reinicio (para no crear una vía de evasión). En desarrollo o pruebas se restablece exclusivamente al expirar la ventana de 15 minutos o al reiniciar el proceso aislado de pruebas. La instancia de producción no debe reiniciarse para eludir bloqueos de usuarios reales; las pruebas automatizadas deben ejecutarse contra un backend y una IP/entorno aislados.

El rate limiting y el registro de estados consumidos son locales al proceso. Si R5 se ejecutara en varias instancias, se requeriría un almacenamiento compartido.

La revocación persistente de sesiones requeriría una tabla o mecanismo adicional. No se agrega en esta fase porque cualquier cambio de esquema debe presentarse como migración revisada y autorizarse antes de ejecutarse.

No se deben colocar secretos OAuth, contraseñas, JWT ni datos personales en logs, commits, documentación o mensajes de error.

## Amenazas pendientes

- Revisión real de Meta/Facebook.
- Pruebas negativas completas de callbacks.
- Pruebas de integración aisladas contra MySQL.
- Política de sesiones persistentes para múltiples instancias.

## Auditoría de dependencias Fase C

La auditoría de producción quedó en cero vulnerabilidades en Backend y Frontend. Se corrigió la vulnerabilidad crítica de `proxy-addr` actualizando su versión transitiva de `2.0.7` a `2.0.8`. No se ejecutó una actualización mayor automática.

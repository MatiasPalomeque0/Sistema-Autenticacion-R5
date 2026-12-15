# Changelog

## Fase B - Seguridad y atomización

- Separación de proveedores OAuth en adaptadores independientes.
- Refactorización de rutas OAuth en controlador, servicio, repositorio y estado.
- State OAuth firmado, con expiración, ruta interna permitida y consumo único durante la instancia.
- Nonce para Google OIDC.
- PKCE preparado para Google, GitHub y Discord.
- Timeouts para llamadas externas.
- Validación estricta de emails verificados.
- JWT con issuer, audience, algoritmo explícito y `jti`.
- Revocación temporal de sesiones durante la ejecución.
- Rate limiting para API, autenticación y OAuth.
- Cabeceras de seguridad y desactivación de `x-powered-by`.
- Validadores y repositorios SQL reutilizables.
- Tests unitarios sin dependencias nuevas.
- Documentación de arquitectura, OAuth, seguridad, pruebas y base de datos.
- Corrección de la documentación para mantener R3 y R5 independientes.

## Estado pendiente

- Pruebas OAuth reales.
- Twitch y X.
- Pruebas de escritura aisladas y E2E autenticado completo.
- Persistencia distribuida de sesiones y rate limiting.

## Fase C - Pruebas automatizadas

- Suite de integración HTTP read-only para Backend.
- Verificación read-only de estructura, restricciones y conteos MySQL.
- Suite Playwright para navegación, formularios, tema y responsive.
- Barreras explícitas para impedir escrituras sobre la base principal desde tests.
- Auditoría de dependencias sin vulnerabilidades de producción.
- Actualización transitiva segura de `proxy-addr`.
- Mocks controlados para Google, GitHub, Discord y Facebook.
- Corrección de la aceptación del email verificado de GitHub en el adaptador.

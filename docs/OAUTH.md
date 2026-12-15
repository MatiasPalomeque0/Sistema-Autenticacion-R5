# OAuth y OpenID Connect en R5

## Conceptos utilizados

- **Authorization Code**: el proveedor devuelve un código de corta duración al callback.
- **State**: valor aleatorio que vincula la solicitud con el callback y reduce el riesgo de CSRF.
- **PKCE**: el Backend genera un verifier y envía únicamente el challenge al proveedor.
- **Nonce**: Google lo utiliza para vincular el ID token con la solicitud OIDC original.
- **Callback**: endpoint exclusivo del Backend, nunca del Frontend.

## State de R5

El state se guarda en `r5_oauth_state` como un payload firmado con una clave derivada de `JWT_SECRET`. Incluye:

- proveedor;
- state aleatorio;
- ruta interna de retorno;
- timestamp de emisión y expiración;
- verifier PKCE cuando corresponde;
- nonce Google cuando corresponde.

La ruta de retorno se limita a `/router/dashboard` o `/state`. El callback consume el state una sola vez durante la vida de la instancia.

## Sesión local

Los proveedores no controlan la sesión interna. Después de validar la identidad, R5 emite su propia cookie `r5_session`. No se guardan tokens de proveedores en el Frontend ni en MySQL.

## Asociación de cuentas

La identidad principal es `provider + provider_user_id`. Si el email externo coincide con un usuario local, R5 no fusiona cuentas automáticamente y devuelve conflicto. La vinculación manual requiere una sesión local y un flujo específico que todavía no forma parte de esta fase.

## Validaciones obligatorias

- Código presente.
- State presente, íntegro, vigente y no reutilizado.
- Callback y proveedor coincidentes.
- Token o perfil externo válido.
- Issuer, audience, firma, expiración y nonce para Google.
- Email explícitamente verificado cuando se use para asociación.
- Timeout de llamadas externas.
- Errores genéricos hacia el navegador.

## Diferencia OAuth 2.0 / OIDC

OAuth 2.0 delega autorización. OpenID Connect agrega una identidad autenticable mediante ID token. Google se trata como OIDC; GitHub, Discord y Facebook se tratan como OAuth con consulta posterior del perfil, según la información disponible de cada proveedor.

## Estado de pruebas

Las pruebas unitarias actuales son simuladas y no equivalen a una autenticación real. Ningún proveedor se declara funcional hasta completar una aplicación externa, callback, login real, persistencia, dashboard y logout.

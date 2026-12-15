# Estado de proveedores OAuth

## Google

- Código: adaptador independiente implementado.
- Protocolo: OAuth 2.0 + OpenID Connect.
- Scopes: `openid email profile`.
- Callback: `http://localhost:4001/api/auth/oauth/google/callback`.
- Seguridad: PKCE, state firmado, nonce, JWKS, issuer y audience.
- Credenciales: no configuradas.
- Login real: NO VERIFICADO.

## GitHub

- Código: adaptador independiente implementado.
- Scopes: `read:user user:email`.
- Callback: `http://localhost:4001/api/auth/oauth/github/callback`.
- Seguridad: state firmado y PKCE.
- Email: solo se acepta un email marcado como verificado por GitHub.
- Credenciales: no configuradas.
- Login real: NO VERIFICADO.

## Discord

- Código: adaptador independiente implementado.
- Scopes: `identify email`.
- Callback: `http://localhost:4001/api/auth/oauth/discord/callback`.
- Seguridad: state firmado, issuer `https://discord.com` y PKCE preparado en el adaptador.
- Email: solo se acepta cuando `verified === true`.
- Credenciales: no configuradas.
- Login real: NO VERIFICADO.

## Facebook / Meta

- Código: adaptador independiente implementado.
- Scopes solicitados: `public_profile,email`.
- Callback: `http://localhost:4001/api/auth/oauth/facebook/callback`.
- Email: no se usa para asociación automática porque la respuesta actual no aporta una señal de verificación suficiente.
- Credenciales: no configuradas.
- Requisitos oficiales actuales: pendientes de revisión antes de una prueba real.
- Login real: NO VERIFICADO.

## Twitch

- Código: NO IMPLEMENTADO.
- Debe evaluarse Authorization Code, validación del token y `user:read:email` antes de incorporarlo.

## X / Twitter

- Código: NO IMPLEMENTADO.
- Debe evaluarse disponibilidad de aplicación, OAuth 2.0 PKCE, scopes y requisitos de acceso antes de incorporarlo.

## Regla de aprobación

Un proveedor solo se marca como FUNCIONAL cuando el usuario completa una autenticación real, el Backend valida la identidad, MySQL registra la cuenta, se crea `r5_session`, el dashboard funciona y logout revoca la sesión local.

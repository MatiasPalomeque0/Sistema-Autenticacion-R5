# Sistema de Usuarios R5

R5 es una evolución independiente de R3. Conserva el registro, login, logout, sesiones, dashboard y las dos variantes de navegación del ejercicio original, y agrega una base preparada para autenticación OAuth.

R3 permanece fuera de esta carpeta y no debe modificarse para ejecutar R5.

## Independencia entre R3 y R5

| Recurso | R5 |
|---|---|
| Proyecto | `C:\Users\matia\OneDrive\Desktop\login` |
| Frontend | `http://localhost:5212` |
| Backend | `http://localhost:4102` |
| MySQL | `127.0.0.1:3308` |
| Base | `sistema_usuarios_r5` |
| Usuario SQL | `r5_app` |
| Cookie | `r5_session` |

La carpeta original de R3 es `C:\Users\matia\OneDrive\Desktop\sistemadeusuarios`. No ejecutar scripts de R5 sobre R3, Aiven ni XAMPP.

## Tecnologías

- React 19, TypeScript, Vite y React Router.
- Express 5, Node.js y TypeScript.
- MySQL 8.4.9 mediante `mysql2`.
- `bcryptjs` para contraseñas locales.
- `jose` y `jsonwebtoken` para validación OIDC y sesiones propias.

## Base de datos R5

Para una instalación nueva y aislada, revisar primero [database/schema.sql](database/schema.sql) y ejecutarlo únicamente contra la base `sistema_usuarios_r5`.

No ejecutar [database/migrations/001_r5_oauth.sql](database/migrations/001_r5_oauth.sql) sobre R3. Esa migración histórica hace referencia a una instalación R3 y no forma parte del procedimiento normal de instalación de R5, que ya posee su propio esquema.

Las tablas actuales son `users` y `oauth_accounts`. La identidad OAuth se identifica mediante `provider + provider_user_id`; una coincidencia de email no vincula cuentas automáticamente.

## Configuración del Backend

Desde `Backend/`:

```powershell
npm install
copy .env.example .env
npm run dev
```

Completar `.env` localmente. No subirlo al repositorio ni pegar secretos en el chat. Las variables principales son:

```text
PORT=4102
CLIENT_ORIGIN=http://localhost:5212
DB_HOST=127.0.0.1
DB_PORT=3308
DB_USER=r5_app
DB_NAME=sistema_usuarios_r5
JWT_SECRET=<secreto local de al menos 32 caracteres>
JWT_ISSUER=sistema-usuarios-r5
JWT_AUDIENCE=sistema-usuarios-r5-web
COOKIE_SECURE=false
FRONTEND_URL=http://localhost:5212
BACKEND_URL=http://localhost:4102
```

## Configuración del Frontend

Desde `Frontend/`:

```powershell
npm install
npm run dev -- --port 5175
```

La aplicación se abre en `http://localhost:5212`.

## Rutas principales

- React Router: `/router/login`, `/router/register`, `/router/dashboard`.
- Variante con `useState`: `/state`.
- API: `/api/health`, `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/users/me`.
- OAuth: `/api/auth/oauth/{provider}` y `/api/auth/oauth/{provider}/callback`.

## OAuth

El Backend contiene adaptadores separados para Google, GitHub, Discord y Facebook/Meta. En esta fase ninguno se declara funcional sin completar la aplicación externa y el flujo real en navegador.

Callbacks locales:

```text
http://localhost:4102/api/auth/oauth/google/callback
http://localhost:4102/api/auth/oauth/github/callback
http://localhost:4102/api/auth/oauth/discord/callback
http://localhost:4102/api/auth/oauth/facebook/callback
```

El flujo implementa state firmado, expiración, consumo único en la instancia, PKCE donde está preparado, nonce para Google, validación OIDC de Google, timeouts y rechazo de emails externos no verificados.

Ver [docs/OAUTH.md](docs/OAUTH.md) y [docs/PROVEEDORES.md](docs/PROVEEDORES.md).

## Seguridad

- Contraseñas con bcrypt.
- SQL parametrizado.
- Cookies HTTP-only, SameSite y Secure configurable.
- JWT con algoritmo HS256 explícito, issuer, audience, expiración y `jti`.
- Revocación temporal en memoria durante la ejecución del Backend.
- Rate limiting para API, login, registro y OAuth.
- Cabeceras de seguridad básicas.
- CORS con lista explícita de orígenes.
- Sin tokens OAuth en React ni `localStorage`.

La revocación en memoria no sustituye una sesión persistida para múltiples instancias. Cualquier migración para persistir sesiones deberá revisarse y autorizarse por separado.

## Pruebas

```powershell
cd Backend
npm run test
npx tsc --noEmit
npm run build

cd ../Frontend
npx tsc -p tsconfig.app.json --noEmit
npm run build
npm run lint
npm run test:e2e
```

Las pruebas cubren validaciones, integración HTTP read-only, estructura MySQL, integridad y reutilización del state OAuth, claims/revocación de JWT y recorridos E2E. El login E2E autenticado requiere credenciales ficticias proporcionadas localmente. Las autenticaciones reales con proveedores externos siguen pendientes.

## Documentación

- [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md)
- [docs/OAUTH.md](docs/OAUTH.md)
- [docs/PROVEEDORES.md](docs/PROVEEDORES.md)
- [docs/SEGURIDAD.md](docs/SEGURIDAD.md)
- [docs/PRUEBAS.md](docs/PRUEBAS.md)
- [docs/BASE_DE_DATOS.md](docs/BASE_DE_DATOS.md)

## Limitaciones actuales

- Twitch y X todavía no están implementados.
- Ningún proveedor OAuth está verificado funcionalmente en esta fase.
- Recuperación, verificación y cambio de contraseña/correo están implementados y se prueban localmente con SMTP aislado.
- El rate limiting actual es local a una instancia.

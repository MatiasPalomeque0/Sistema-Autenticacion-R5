# Arquitectura de R5

## Separación de proyectos

R5 vive en `C:\Users\matia\OneDrive\Desktop\login`. R3 vive en `C:\Users\matia\OneDrive\Desktop\sistemadeusuarios` y no es una dependencia de R5.

R5 usa Frontend en el puerto 5175, Backend en el puerto 4001 y MySQL en `127.0.0.1:3307`, base `sistema_usuarios_r5`.

## Frontend

React organiza la interfaz en componentes, contexto de autenticación, páginas y rutas. `AuthContext` consulta la sesión actual y conserva el usuario en memoria; el navegador conserva únicamente la cookie HTTP-only emitida por el Backend.

Se mantienen dos variantes didácticas:

- React Router bajo `/router/*`.
- Navegación mediante estado bajo `/state`.

## Backend

```text
src/
├── config/          entorno y pool MySQL
├── controllers/     coordinación de solicitudes HTTP OAuth
├── errors/          errores de dominio OAuth
├── middleware/      autenticación, rate limiting y cabeceras
├── oauth/           estado y adaptadores de proveedores
├── repositories/    consultas SQL y transacciones
├── routes/          contratos HTTP
├── services/        casos de uso OAuth
├── types/           tipos de dominio
├── utils/           cookies, JWT y utilidades
└── validators/      validaciones reutilizables
```

Las rutas no deben contener credenciales, consultas complejas ni lógica de intercambio OAuth. Los adaptadores convierten la respuesta de cada proveedor a una identidad común.

## Flujo tradicional

1. El Frontend envía email y contraseña al Backend.
2. El Backend valida la entrada.
3. `bcryptjs` compara o genera el hash.
4. El repositorio ejecuta SQL parametrizado.
5. Se genera un JWT propio.
6. El JWT se entrega en la cookie `r5_session`.
7. Las rutas privadas validan firma, issuer, audience, expiración, `jti` y método de autenticación.

## Flujo OAuth

1. La ruta valida el proveedor y que esté configurado.
2. Se crea state aleatorio, firmado y con expiración.
3. Se crea PKCE cuando el adaptador lo utiliza.
4. Google agrega nonce OIDC.
5. El proveedor redirige al callback exacto de R5.
6. Se valida state, integridad, expiración y consumo único.
7. El adaptador intercambia el código con timeout.
8. Se valida la identidad del proveedor.
9. El repositorio crea o recupera la cuenta dentro de una transacción.
10. Se emite la sesión local R5.

La base no almacena access tokens externos.

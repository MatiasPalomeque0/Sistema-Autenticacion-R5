# Base de datos R5

## Conexión

- Motor: MySQL Community Server 8.4.9.
- Host: `127.0.0.1`.
- Puerto: `3307`.
- Base: `sistema_usuarios_r5`.
- Usuario: `r5_app`.

R3 utiliza una infraestructura separada y no debe recibir scripts de R5.

## Entidades

### users

Contiene la identidad local: `id`, `name`, `email`, `password_hash`, `avatar_url` y `created_at`.

`password_hash` puede ser NULL para usuarios creados mediante OAuth.

### oauth_accounts

Contiene la identidad externa: `provider`, `provider_user_id`, `email_provider`, `avatar_url` y su relación `user_id`.

Restricciones principales:

- PRIMARY KEY en ambas tablas.
- UNIQUE en `users.email`.
- UNIQUE en `(provider, provider_user_id)`.
- UNIQUE en `(user_id, provider)`.
- Foreign key `oauth_accounts.user_id -> users.id`.
- `ON DELETE CASCADE` para cuentas externas.

## Normalización

El diseño cumple razonablemente 1FN, 2FN y 3FN para el alcance actual. `email_provider` y `avatar_url` son snapshots del proveedor, mientras que la identidad estable es `provider + provider_user_id`.

## Instalación

La instalación nueva utiliza `database/schema.sql` contra la base R5. No ejecutar `database/migrations/001_r5_oauth.sql` sobre R3 ni sobre una base que ya contiene las tablas actuales.

## Estado conocido

La base R5 contiene un usuario ficticio tradicional de prueba y ninguna cuenta OAuth registrada. No se muestran datos personales ni credenciales en esta documentación.

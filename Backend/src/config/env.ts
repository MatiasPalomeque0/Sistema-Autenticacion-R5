/**
 * Archivo: Backend/src/config/env.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo env: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import 'dotenv/config';

const port = Number(process.env.PORT ?? 4001);
const jwtSecret = process.env.JWT_SECRET;
const jwtIssuer = process.env.JWT_ISSUER ?? 'sistema-usuarios-r5';
const jwtAudience = process.env.JWT_AUDIENCE ?? 'sistema-usuarios-r5-web';
const clientOrigins = (process.env.CLIENT_ORIGIN ?? 'http://localhost:5212')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT debe ser un número entero entre 1 y 65535.');
}

if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error('JWT_SECRET debe existir y tener al menos 32 caracteres.');
}

if (!jwtIssuer || !jwtAudience) {
  throw new Error('JWT_ISSUER y JWT_AUDIENCE deben estar definidos.');
}

export const env = {
  port,
  clientOrigin: clientOrigins[0] ?? 'http://localhost:5212',
  clientOrigins,
  frontendUrl: (process.env.FRONTEND_URL ?? clientOrigins[0] ?? 'http://localhost:5212').replace(/\/$/, ''),
  backendUrl: (process.env.BACKEND_URL ?? `http://localhost:${port}`).replace(/\/$/, ''),
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME ?? 'sistema_usuarios_r5',
  },
  jwtSecret,
  jwtIssuer,
  jwtAudience,
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  // Se activa explícitamente después de aplicar 002_seguridad_y_administracion.sql.
  sessionStore: process.env.SESSION_STORE ?? 'memory',
  smtp: { host: process.env.SMTP_HOST ?? '127.0.0.1', port: Number(process.env.SMTP_PORT ?? 2525), from: process.env.SMTP_FROM ?? 'no-reply@r5.local' },
  oauth: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID ?? '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? '',
    },
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID ?? '',
      clientSecret: process.env.DISCORD_CLIENT_SECRET ?? '',
    },
    facebook: {
      clientId: process.env.FACEBOOK_CLIENT_ID ?? '',
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET ?? '',
      graphVersion: process.env.FACEBOOK_GRAPH_VERSION ?? 'v24.0',
    },
  },
};

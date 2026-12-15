/**
 * Archivo: Backend/src/utilidades/sesionesToken.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo sesionesToken: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { env } from '../config/env.js';
import type { AuthMethod } from '../types/usuario.js';

export interface SessionClaims {
  sub: string;
  authMethod: AuthMethod;
  jti: string;
  iss: string;
  aud: string;
  iat: number;
  exp: number;
}

const revokedSessions = new Map<string, number>();

function cleanupRevokedSessions(): void {
  const now = Date.now();
  for (const [jti, expiresAt] of revokedSessions) {
    if (expiresAt <= now) revokedSessions.delete(jti);
  }
}

export function createSessionToken(userId: number, authMethod: AuthMethod): string {
  return jwt.sign({ authMethod }, env.jwtSecret, {
    algorithm: 'HS256',
    subject: String(userId),
    issuer: env.jwtIssuer,
    audience: env.jwtAudience,
    jwtid: randomUUID(),
    expiresIn: '2h',
  });
}

export function verifySessionToken(token: string): SessionClaims {
  cleanupRevokedSessions();
  const payload = jwt.verify(token, env.jwtSecret, {
    algorithms: ['HS256'],
    issuer: env.jwtIssuer,
    audience: env.jwtAudience,
  });

  if (typeof payload === 'string' || !payload.sub || !payload.jti || !payload.exp) {
    throw new Error('Claims de sesión incompletos.');
  }

  if (revokedSessions.has(payload.jti)) {
    throw new Error('La sesión fue revocada.');
  }

  return {
    sub: payload.sub,
    authMethod: payload.authMethod as AuthMethod,
    jti: payload.jti,
    iss: String(payload.iss ?? ''),
    aud: String(Array.isArray(payload.aud) ? payload.aud[0] : payload.aud ?? ''),
    iat: Number(payload.iat ?? 0),
    exp: payload.exp,
  };
}

export function revokeSessionToken(token: string): void {
  const decoded = jwt.decode(token);
  if (!decoded || typeof decoded === 'string' || !decoded.jti || !decoded.exp) return;
  revokedSessions.set(decoded.jti, decoded.exp * 1000);
  cleanupRevokedSessions();
}

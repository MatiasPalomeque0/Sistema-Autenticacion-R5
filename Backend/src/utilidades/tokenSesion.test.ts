/**
 * Archivo: Backend/src/utilidades/tokenSesion.test.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo tokenSesion.test: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import assert from 'node:assert/strict';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import type { Response } from 'express';
import { env } from '../config/env.js';
import { setSessionCookie } from './sesiones.js';
import { createSessionToken, revokeSessionToken, verifySessionToken } from './sesionesToken.js';

test('los JWT de sesión incluyen claims verificables y pueden revocarse', () => {
  const token = createSessionToken(123, 'password');
  const claims = verifySessionToken(token);
  assert.equal(claims.sub, '123');
  assert.equal(claims.authMethod, 'password');
  assert.ok(claims.jti);
  revokeSessionToken(token);
  assert.throws(() => verifySessionToken(token));
});

test('rechaza JWT con issuer, audience, firma o expiración incorrectos', () => {
  const wrongIssuer = jwt.sign({ authMethod: 'password' }, env.jwtSecret, {
    algorithm: 'HS256', subject: '123', issuer: 'issuer-invalido', audience: env.jwtAudience, expiresIn: '2h',
  });
  const wrongAudience = jwt.sign({ authMethod: 'password' }, env.jwtSecret, {
    algorithm: 'HS256', subject: '123', issuer: env.jwtIssuer, audience: 'audience-invalida', expiresIn: '2h',
  });
  const expired = jwt.sign({ authMethod: 'password' }, env.jwtSecret, {
    algorithm: 'HS256', subject: '123', issuer: env.jwtIssuer, audience: env.jwtAudience, expiresIn: -1,
  });
  const valid = createSessionToken(123, 'password');
  const manipulated = `${valid.slice(0, -1)}${valid.endsWith('a') ? 'b' : 'a'}`;

  assert.throws(() => verifySessionToken(wrongIssuer));
  assert.throws(() => verifySessionToken(wrongAudience));
  assert.throws(() => verifySessionToken(expired));
  assert.throws(() => verifySessionToken(manipulated));
});

test('la cookie de sesión se configura como HTTP-only y SameSite lax', () => {
  let cookieOptions: Record<string, unknown> | undefined;
  const response = {
    cookie: (_name: string, _value: string, options: Record<string, unknown>) => {
      cookieOptions = options;
    },
  } as unknown as Response;

  setSessionCookie(response, 'test-token');
  assert.equal(cookieOptions?.httpOnly, true);
  assert.equal(cookieOptions?.sameSite, 'lax');
  assert.equal(cookieOptions?.path, '/');
});

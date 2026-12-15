/**
 * Archivo: Backend/src/oauth/state.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo state: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Response } from 'express';
import { env } from '../config/env.js';
import type { OAuthProvider, OAuthReturnPath, OAuthState } from './types.js';

export const OAUTH_STATE_COOKIE = 'r5_oauth_state';
export const OAUTH_STATE_MAX_AGE = 10 * 60 * 1000;

const consumedStates = new Map<string, number>();

function signingKey(): Buffer {
  return createHmac('sha256', env.jwtSecret).update('r5-oauth-state-v1').digest();
}

function cleanupConsumedStates(): void {
  const now = Date.now();
  for (const [state, expiresAt] of consumedStates) {
    if (expiresAt <= now) consumedStates.delete(state);
  }
}

export function getReturnPath(value: unknown): OAuthReturnPath {
  return value === '/state' ? '/state' : '/router/dashboard';
}

export function isOAuthProvider(value: string): value is OAuthProvider {
  return value === 'google' || value === 'github' || value === 'discord' || value === 'facebook';
}

export function encodeOAuthState(state: OAuthState): string {
  const payload = Buffer.from(JSON.stringify(state), 'utf8').toString('base64url');
  const signature = createHmac('sha256', signingKey()).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function getCookieValue(cookieHeader: string | undefined, cookieName: string): string | undefined {
  return cookieHeader
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`))
    ?.slice(cookieName.length + 1);
}

export function readOAuthState(cookieHeader: string | undefined): OAuthState | undefined {
  const value = getCookieValue(cookieHeader, OAUTH_STATE_COOKIE);
  if (!value) return undefined;

  const [payload, signature] = value.split('.');
  if (!payload || !signature) return undefined;

  try {
    const expected = createHmac('sha256', signingKey()).update(payload).digest();
    const received = Buffer.from(signature, 'base64url');
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) return undefined;

    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as Partial<OAuthState>;
    const provider = typeof parsed.provider === 'string' && isOAuthProvider(parsed.provider)
      ? parsed.provider
      : undefined;
    if (!parsed.state || !provider
      || typeof parsed.issuedAt !== 'number' || typeof parsed.expiresAt !== 'number'
      || parsed.expiresAt <= Date.now()) return undefined;

    return {
      provider,
      state: parsed.state,
      returnPath: getReturnPath(parsed.returnPath),
      issuedAt: parsed.issuedAt,
      expiresAt: parsed.expiresAt,
      codeVerifier: parsed.codeVerifier,
      nonce: parsed.nonce,
    };
  } catch {
    return undefined;
  }
}

export function consumeOAuthState(state: OAuthState): boolean {
  cleanupConsumedStates();
  if (consumedStates.has(state.state)) return false;
  consumedStates.set(state.state, state.expiresAt);
  return true;
}

export function setOAuthStateCookie(res: Response, state: OAuthState): void {
  res.cookie(OAUTH_STATE_COOKIE, encodeOAuthState(state), {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.cookieSecure,
    maxAge: OAUTH_STATE_MAX_AGE,
    path: '/api/auth/oauth',
  });
}

export function createOAuthState(
  provider: OAuthProvider,
  returnPath: OAuthReturnPath,
  options: Pick<OAuthState, 'codeVerifier' | 'nonce'> = {},
): OAuthState {
  const now = Date.now();
  return {
    provider,
    state: randomBytes(32).toString('base64url'),
    returnPath,
    issuedAt: now,
    expiresAt: now + OAUTH_STATE_MAX_AGE,
    ...options,
  };
}

export function clearOAuthStateCookie(res: Response): void {
  res.clearCookie(OAUTH_STATE_COOKIE, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.cookieSecure,
    path: '/api/auth/oauth',
  });
}

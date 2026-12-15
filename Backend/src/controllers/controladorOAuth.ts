/**
 * Archivo: Backend/src/controllers/controladorOAuth.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo oauthController: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';
import { env } from '../config/env.js';
import { OAuthEmailConflictError, OAuthProviderError } from '../errors/erroresOAuth.js';
import { createAuthorizationUrl, authenticateWithOAuthCode, isOAuthConfigured } from '../services/servicioOAuth.js';
import {
  clearOAuthStateCookie,
  consumeOAuthState,
  createOAuthState,
  getReturnPath,
  isOAuthProvider,
  readOAuthState,
  setOAuthStateCookie,
} from '../oauth/state.js';
import type { OAuthProvider, OAuthReturnPath } from '../oauth/types.js';
import { clearSessionCookie, setSessionCookie } from '../utilidades/sesiones.js';
import { createSessionToken, verifySessionToken } from '../utilidades/sesionesToken.js';
import { registerSession } from '../repositorios/repositorioSesiones.js';
import { isDatabaseUnavailable } from '../utilidades/utilidadesUsuario.js';

function redirectToFrontend(res: Response, returnPath: OAuthReturnPath, reason?: string): void {
  const destination = reason && returnPath === '/router/dashboard' ? '/router/login' : getReturnPath(returnPath);
  const url = new URL(destination, env.frontendUrl);
  url.searchParams.set('oauth', reason ? 'error' : 'success');
  if (reason) url.searchParams.set('reason', reason);
  res.redirect(url.toString());
}

function getProviderParam(req: Request): string {
  return typeof req.params.provider === 'string' ? req.params.provider : '';
}

export function startOAuth(req: Request, res: Response): void {
  const providerValue = getProviderParam(req);
  const returnPath = getReturnPath(req.query.returnTo);
  if (!isOAuthProvider(providerValue)) {
    redirectToFrontend(res, returnPath, 'provider');
    return;
  }

  const provider = providerValue as OAuthProvider;
  if (!isOAuthConfigured(provider)) {
    redirectToFrontend(res, returnPath, 'not_configured');
    return;
  }

  const codeVerifier = provider === 'google' || provider === 'github' || provider === 'discord'
    ? randomBytes(32).toString('base64url')
    : undefined;
  const nonce = provider === 'google' ? randomBytes(32).toString('base64url') : undefined;
  const state = createOAuthState(provider, returnPath, { codeVerifier, nonce });
  setOAuthStateCookie(res, state);
  res.redirect(createAuthorizationUrl(provider, state));
}

export async function handleOAuthCallback(req: Request, res: Response): Promise<void> {
  const providerValue = getProviderParam(req);
  const state = readOAuthState(req.header('Cookie'));
  const returnPath = state?.returnPath ?? '/router/dashboard';

  if (!isOAuthProvider(providerValue) || !state || state.provider !== providerValue) {
    clearOAuthStateCookie(res);
    redirectToFrontend(res, returnPath, 'state_mismatch');
    return;
  }

  if (req.query.error === 'access_denied') {
    clearOAuthStateCookie(res);
    redirectToFrontend(res, returnPath, 'cancelled');
    return;
  }

  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const returnedState = typeof req.query.state === 'string' ? req.query.state : '';
  const returnedIssuer = typeof req.query.iss === 'string' ? req.query.iss : '';
  const issuerIsValid = providerValue !== 'discord' || returnedIssuer === 'https://discord.com';
  if (!code || !returnedState || returnedState !== state.state || !issuerIsValid || !consumeOAuthState(state)) {
    clearOAuthStateCookie(res);
    redirectToFrontend(res, returnPath, 'state_mismatch');
    return;
  }

  try {
    const userId = await authenticateWithOAuthCode(providerValue, code, state);
    clearOAuthStateCookie(res);
    clearSessionCookie(res);
    const token = createSessionToken(userId, providerValue);
    if (env.sessionStore === 'database') {
      const claims = verifySessionToken(token);
      await registerSession(userId, claims.jti, providerValue, new Date(claims.exp * 1000));
    }
    setSessionCookie(res, token);
    redirectToFrontend(res, returnPath);
  } catch (error: unknown) {
    clearOAuthStateCookie(res);
    const reason = error instanceof OAuthEmailConflictError
      ? 'email_exists'
      : error instanceof OAuthProviderError
        ? 'provider'
        : isDatabaseUnavailable(error)
          ? 'database'
          : 'server';
    redirectToFrontend(res, returnPath, reason);
  }
}

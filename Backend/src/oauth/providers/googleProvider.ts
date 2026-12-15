/**
 * Archivo: Backend/src/oauth/providers/googleProvider.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo googleProvider: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose';
import { env } from '../../config/env.js';
import { OAuthProviderError } from '../../errors/erroresOAuth.js';
import type { OAuthProviderAdapter, OAuthState, OAuthIdentity } from '../types.js';
import {
  callbackUrl,
  createCodeChallenge,
  fetchExternal,
  normalizeAvatar,
  normalizeEmail,
  normalizeName,
  postForm,
  type TokenResponse,
} from '../utilidadesProveedor.js';

interface GoogleIdTokenClaims extends JWTPayload {
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
  nonce?: string;
}

const GOOGLE_JWKS = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));

export const googleProvider: OAuthProviderAdapter = {
  provider: 'google',

  isConfigured(): boolean {
    return Boolean(env.oauth.google.clientId && env.oauth.google.clientSecret);
  },

  createAuthorizationUrl(state: OAuthState): string {
    if (!state.codeVerifier || !state.nonce) throw new OAuthProviderError('Estado Google incompleto.');
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('client_id', env.oauth.google.clientId);
    url.searchParams.set('redirect_uri', callbackUrl('google', env.backendUrl));
    url.searchParams.set('scope', 'openid email profile');
    url.searchParams.set('state', state.state);
    url.searchParams.set('code_challenge', createCodeChallenge(state.codeVerifier));
    url.searchParams.set('code_challenge_method', 'S256');
    url.searchParams.set('nonce', state.nonce);
    return url.toString();
  },

  async exchangeCode(code: string, state: OAuthState): Promise<OAuthIdentity> {
    if (!state.codeVerifier || !state.nonce) throw new OAuthProviderError('Estado Google incompleto.');
    const token = await postForm<TokenResponse>('https://oauth2.googleapis.com/token', {
      code,
      client_id: env.oauth.google.clientId,
      client_secret: env.oauth.google.clientSecret,
      redirect_uri: callbackUrl('google', env.backendUrl),
      grant_type: 'authorization_code',
      code_verifier: state.codeVerifier,
    });

    if (!token.id_token || !token.access_token) {
      throw new OAuthProviderError('Google no devolvió una credencial completa.');
    }

    try {
      const { payload } = await jwtVerify<GoogleIdTokenClaims>(token.id_token, GOOGLE_JWKS, {
        issuer: ['https://accounts.google.com', 'accounts.google.com'],
        audience: env.oauth.google.clientId,
      });
      if (payload.nonce !== state.nonce || !payload.sub) {
        throw new OAuthProviderError('La identidad Google no superó la validación de nonce.');
      }

      return {
        provider: 'google',
        providerUserId: payload.sub,
        name: normalizeName(payload.name, 'Usuario de Google'),
        email: normalizeEmail(payload.email, payload.email_verified === true),
        avatarUrl: normalizeAvatar(payload.picture),
      };
    } catch (error) {
      if (error instanceof OAuthProviderError) throw error;
      throw new OAuthProviderError('Google devolvió un ID token inválido.');
    }
  },
};

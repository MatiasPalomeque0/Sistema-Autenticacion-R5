/**
 * Archivo: Backend/src/oauth/providers/githubProvider.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo githubProvider: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { env } from '../../config/env.js';
import type { OAuthProviderAdapter, OAuthState, OAuthIdentity } from '../types.js';
import {
  callbackUrl,
  createCodeChallenge,
  getJson,
  normalizeAvatar,
  normalizeEmail,
  normalizeName,
  postForm,
  type TokenResponse,
} from '../utilidadesProveedor.js';
import { OAuthProviderError } from '../../errors/erroresOAuth.js';

interface GithubProfile {
  id: number;
  login?: string;
  name?: string | null;
  email?: string | null;
  avatar_url?: string | null;
}

interface GithubEmail {
  email?: string;
  primary?: boolean;
  verified?: boolean;
}

export const githubProvider: OAuthProviderAdapter = {
  provider: 'github',

  isConfigured(): boolean {
    return Boolean(env.oauth.github.clientId && env.oauth.github.clientSecret);
  },

  createAuthorizationUrl(state: OAuthState): string {
    if (!state.codeVerifier) throw new OAuthProviderError('Estado GitHub incompleto.');
    const url = new URL('https://github.com/login/oauth/authorize');
    url.searchParams.set('client_id', env.oauth.github.clientId);
    url.searchParams.set('redirect_uri', callbackUrl('github', env.backendUrl));
    url.searchParams.set('scope', 'read:user user:email');
    url.searchParams.set('state', state.state);
    url.searchParams.set('code_challenge', createCodeChallenge(state.codeVerifier));
    url.searchParams.set('code_challenge_method', 'S256');
    return url.toString();
  },

  async exchangeCode(code: string, state: OAuthState): Promise<OAuthIdentity> {
    if (!state.codeVerifier) throw new OAuthProviderError('Estado GitHub incompleto.');
    const token = await postForm<TokenResponse>('https://github.com/login/oauth/access_token', {
      client_id: env.oauth.github.clientId,
      client_secret: env.oauth.github.clientSecret,
      code,
      redirect_uri: callbackUrl('github', env.backendUrl),
      code_verifier: state.codeVerifier,
    }, { Accept: 'application/json' });

    if (!token.access_token) throw new OAuthProviderError('GitHub no devolvió un token válido.');
    const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'sistema-usuarios-r5' };
    const profile = await getJson<GithubProfile>('https://api.github.com/user', token.access_token, headers);
    const emails = await getJson<GithubEmail[]>('https://api.github.com/user/emails', token.access_token, headers);
    if (!Number.isSafeInteger(profile.id) || profile.id <= 0 || !Array.isArray(emails)) {
      throw new OAuthProviderError('GitHub devolvió un perfil incompleto.');
    }
    const verifiedEmail = emails.find((entry) => entry.primary && entry.verified)
      ?? emails.find((entry) => entry.verified);

    return {
      provider: 'github',
      providerUserId: String(profile.id),
      name: normalizeName(profile.name ?? profile.login, 'Usuario de GitHub'),
      email: normalizeEmail(verifiedEmail?.email, verifiedEmail?.verified === true),
      avatarUrl: normalizeAvatar(profile.avatar_url),
    };
  },
};

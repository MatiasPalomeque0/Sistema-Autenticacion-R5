/**
 * Archivo: Backend/src/oauth/providers/discordProvider.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo discordProvider: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { env } from '../../config/env.js';
import { OAuthProviderError } from '../../errors/erroresOAuth.js';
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

interface DiscordProfile {
  id: string;
  username?: string;
  global_name?: string | null;
  email?: string | null;
  verified?: boolean;
  avatar?: string | null;
}

export const discordProvider: OAuthProviderAdapter = {
  provider: 'discord',

  isConfigured(): boolean {
    return Boolean(env.oauth.discord.clientId && env.oauth.discord.clientSecret);
  },

  createAuthorizationUrl(state: OAuthState): string {
    if (!state.codeVerifier) throw new OAuthProviderError('Estado Discord incompleto.');
    const url = new URL('https://discord.com/oauth2/authorize');
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('client_id', env.oauth.discord.clientId);
    url.searchParams.set('redirect_uri', callbackUrl('discord', env.backendUrl));
    url.searchParams.set('scope', 'identify email');
    url.searchParams.set('state', state.state);
    url.searchParams.set('code_challenge', createCodeChallenge(state.codeVerifier));
    url.searchParams.set('code_challenge_method', 'S256');
    return url.toString();
  },

  async exchangeCode(code: string, state: OAuthState): Promise<OAuthIdentity> {
    if (!state.codeVerifier) throw new OAuthProviderError('Estado Discord incompleto.');
    const token = await postForm<TokenResponse>('https://discord.com/api/oauth2/token', {
      client_id: env.oauth.discord.clientId,
      client_secret: env.oauth.discord.clientSecret,
      grant_type: 'authorization_code',
      code,
      redirect_uri: callbackUrl('discord', env.backendUrl),
      code_verifier: state.codeVerifier,
    });
    if (!token.access_token) throw new OAuthProviderError('Discord no devolvió un token válido.');

    const profile = await getJson<DiscordProfile>('https://discord.com/api/users/@me', token.access_token);
    if (!profile.id || typeof profile.id !== 'string') {
      throw new OAuthProviderError('Discord devolvió un perfil incompleto.');
    }
    const avatarUrl = profile.avatar ? `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.png` : null;
    return {
      provider: 'discord',
      providerUserId: profile.id,
      name: normalizeName(profile.global_name ?? profile.username, 'Usuario de Discord'),
      email: normalizeEmail(profile.email, profile.verified === true),
      avatarUrl: normalizeAvatar(avatarUrl),
    };
  },
};

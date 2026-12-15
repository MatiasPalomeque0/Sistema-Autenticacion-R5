/**
 * Archivo: Backend/src/oauth/providers/facebookProvider.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo facebookProvider: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { env } from '../../config/env.js';
import { OAuthProviderError } from '../../errors/erroresOAuth.js';
import type { OAuthProviderAdapter, OAuthState, OAuthIdentity } from '../types.js';
import {
  callbackUrl,
  fetchExternal,
  getJson,
  normalizeAvatar,
  normalizeEmail,
  normalizeName,
  readJson,
  type TokenResponse,
} from '../utilidadesProveedor.js';

interface FacebookProfile {
  id: string;
  name?: string;
  email?: string;
  picture?: { data?: { url?: string } };
}

export const facebookProvider: OAuthProviderAdapter = {
  provider: 'facebook',

  isConfigured(): boolean {
    return Boolean(env.oauth.facebook.clientId && env.oauth.facebook.clientSecret);
  },

  createAuthorizationUrl(state: OAuthState): string {
    const url = new URL(`https://www.facebook.com/${env.oauth.facebook.graphVersion}/dialog/oauth`);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('client_id', env.oauth.facebook.clientId);
    url.searchParams.set('redirect_uri', callbackUrl('facebook', env.backendUrl));
    url.searchParams.set('scope', 'public_profile,email');
    url.searchParams.set('state', state.state);
    return url.toString();
  },

  async exchangeCode(code: string): Promise<OAuthIdentity> {
    const graphBase = `https://graph.facebook.com/${env.oauth.facebook.graphVersion}`;
    const tokenUrl = new URL(`${graphBase}/oauth/access_token`);
    tokenUrl.searchParams.set('client_id', env.oauth.facebook.clientId);
    tokenUrl.searchParams.set('client_secret', env.oauth.facebook.clientSecret);
    tokenUrl.searchParams.set('redirect_uri', callbackUrl('facebook', env.backendUrl));
    tokenUrl.searchParams.set('code', code);
    const tokenResponse = await fetchExternal(tokenUrl);
    const token = await readJson<TokenResponse>(tokenResponse, 'Facebook rechazó el intercambio de autorización.');
    if (!token.access_token) throw new OAuthProviderError('Facebook no devolvió un token válido.');

    const profileUrl = new URL(`${graphBase}/me`);
    profileUrl.searchParams.set('fields', 'id,name,email,picture.type(large)');
    const profile = await getJson<FacebookProfile>(profileUrl.toString(), token.access_token);
    if (!profile.id || typeof profile.id !== 'string') {
      throw new OAuthProviderError('Facebook devolvió un perfil incompleto.');
    }
    return {
      provider: 'facebook',
      providerUserId: profile.id,
      name: normalizeName(profile.name, 'Usuario de Facebook'),
      // La respuesta actual no aporta una señal de verificación suficiente para vincular por email.
      email: normalizeEmail(profile.email, false),
      avatarUrl: normalizeAvatar(profile.picture?.data?.url),
    };
  },
};

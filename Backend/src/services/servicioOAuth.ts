/**
 * Archivo: Backend/src/services/servicioOAuth.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo oauthService: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { findOrCreateOAuthUser } from '../repositorios/repositorioOAuth.js';
import { getOAuthProvider } from '../oauth/providers/index.js';
import type { OAuthIdentity, OAuthProvider, OAuthState } from '../oauth/types.js';

export function isOAuthConfigured(provider: OAuthProvider): boolean {
  return getOAuthProvider(provider).isConfigured();
}

export function createAuthorizationUrl(provider: OAuthProvider, state: OAuthState): string {
  return getOAuthProvider(provider).createAuthorizationUrl(state);
}

export async function authenticateWithOAuthCode(
  provider: OAuthProvider,
  code: string,
  state: OAuthState,
): Promise<number> {
  const identity: OAuthIdentity = await getOAuthProvider(provider).exchangeCode(code, state);
  return findOrCreateOAuthUser(identity);
}

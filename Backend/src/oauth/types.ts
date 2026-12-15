/**
 * Archivo: Backend/src/oauth/types.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo types: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import type { AuthMethod } from '../types/usuario.js';

export type OAuthProvider = Exclude<AuthMethod, 'password'>;
export type OAuthReturnPath = '/router/dashboard' | '/state';

export interface OAuthState {
  provider: OAuthProvider;
  state: string;
  returnPath: OAuthReturnPath;
  issuedAt: number;
  expiresAt: number;
  codeVerifier?: string;
  nonce?: string;
}

export interface OAuthIdentity {
  provider: OAuthProvider;
  providerUserId: string;
  name: string;
  email: string | null;
  avatarUrl: string | null;
}

export interface OAuthProviderAdapter {
  readonly provider: OAuthProvider;
  isConfigured(): boolean;
  createAuthorizationUrl(state: OAuthState): string;
  exchangeCode(code: string, state: OAuthState): Promise<OAuthIdentity>;
}

/**
 * Archivo: Backend/src/oauth/providers/index.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo index: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import type { OAuthProvider, OAuthProviderAdapter } from '../types.js';
import { discordProvider } from './discordProvider.js';
import { facebookProvider } from './facebookProvider.js';
import { githubProvider } from './githubProvider.js';
import { googleProvider } from './googleProvider.js';

const providers: Record<OAuthProvider, OAuthProviderAdapter> = {
  google: googleProvider,
  github: githubProvider,
  discord: discordProvider,
  facebook: facebookProvider,
};

export function getOAuthProvider(provider: OAuthProvider): OAuthProviderAdapter {
  return providers[provider];
}

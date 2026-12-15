/**
 * Archivo: Backend/src/errors/erroresOAuth.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo oauthErrors: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

export class OAuthProviderError extends Error {
  readonly code = 'oauth_provider';
}

export class OAuthEmailConflictError extends Error {
  readonly code = 'oauth_email_conflict';
}

/**
 * Archivo: Backend/src/utilidades/utilidadesUsuario.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo userUtils: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import type { AuthMethod, PublicUser } from '../types/usuario.js';

export function toPublicUser(
  user: { id: number; name: string; email: string | null; avatar_url: string | null; created_at: Date; role?: 'usuario' | 'administrador'; is_active?: boolean },
  authMethod: AuthMethod = 'password',
): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatar_url,
    createdAt: user.created_at.toISOString(),
    authMethod,
    role: user.role ?? 'usuario',
    isActive: user.is_active ?? true,
  };
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isDatabaseUnavailable(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('code' in error)) return false;
  return ['ECONNREFUSED', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST', 'ECONNRESET', 'ENOTFOUND', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR'].includes(String(error.code));
}

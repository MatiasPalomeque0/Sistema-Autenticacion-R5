/**
 * Archivo: Backend/src/types/usuario.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo user: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import type { RowDataPacket } from 'mysql2';

export type AuthMethod = 'password' | 'google' | 'github' | 'discord' | 'facebook';
export type UserRole = 'usuario' | 'administrador';

export function isAuthMethod(value: unknown): value is AuthMethod {
  return value === 'password'
    || value === 'google'
    || value === 'github'
    || value === 'discord'
    || value === 'facebook';
}

export interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string | null;
  password_hash: string | null;
  avatar_url: string | null;
  created_at: Date;
  role: UserRole;
  is_active: boolean;
  email_verified_at: Date | null;
  updated_at: Date;
}

export interface PublicUserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string | null;
  avatar_url: string | null;
  created_at: Date;
  role: UserRole;
  is_active: boolean;
}

export interface PublicUser {
  id: number;
  name: string;
  email: string | null;
  avatarUrl: string | null;
  createdAt: string;
  authMethod: AuthMethod;
  role: UserRole;
  isActive: boolean;
}

export interface AuthenticatedRequest {
  user?: PublicUser;
}

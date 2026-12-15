/**
 * Archivo: Frontend/src/types/usuario.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo user: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

export type AuthMethod = 'password' | 'google' | 'github' | 'discord' | 'facebook';
export type UserRole = 'usuario' | 'administrador';

export interface User {
  id: number;
  name: string;
  email: string | null;
  avatarUrl: string | null;
  createdAt: string;
  authMethod: AuthMethod;
  role: UserRole;
  isActive: boolean;
}

export interface AuthResponse {
  user: User;
}

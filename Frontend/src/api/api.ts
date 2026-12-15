/**
 * Archivo: Frontend/src/api/api.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo api: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import type { AuthResponse, User } from '../types/usuario';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4001/api';

interface ApiErrorResponse {
  message?: string;
}

export class ApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(0, 'No se pudo conectar con la API. Verificá que el backend esté ejecutándose.');
  }

  const data = (await response.json().catch(() => ({}))) as T & ApiErrorResponse;
  if (!response.ok) {
    throw new ApiError(response.status, data.message ?? 'Ocurrió un error al comunicarse con la API.');
  }
  return data;
}

export function registerUser(payload: { name: string; email: string; password: string }): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
}

export function loginUser(payload: { email: string; password: string }): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
}

export function logoutUser(): Promise<void> {
  return request<void>('/auth/logout', { method: 'POST' });
}

export function getCurrentUser(): Promise<{ user: User }> {
  return request<{ user: User }>('/users/me');
}

export interface ManagedUser extends User { }
export function listManagedUsers(): Promise<{ users: ManagedUser[] }> {
  return request<{ users: ManagedUser[] }>('/admin/users');
}
export function changeManagedRole(id: number, role: User['role']): Promise<void> {
  return request<void>(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) });
}
export function changeManagedStatus(id: number, isActive: boolean): Promise<void> {
  return request<void>(`/admin/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) });
}
export function requestEmailVerification(email: string): Promise<{ message: string }> { return request<{ message: string }>('/auth/verification/request', { method: 'POST', body: JSON.stringify({ email }) }); }
export function confirmEmailVerification(token: string): Promise<void> { return request<void>('/auth/verification/confirm', { method: 'POST', body: JSON.stringify({ token }) }); }
export function requestPasswordReset(email: string): Promise<{ message: string }> { return request<{ message: string }>('/auth/password/request', { method: 'POST', body: JSON.stringify({ email }) }); }
export function resetPassword(token: string, newPassword: string): Promise<void> { return request<void>('/auth/password/reset', { method: 'POST', body: JSON.stringify({ token, newPassword }) }); }
export function requestEmailChange(email: string): Promise<{ message: string }> { return request<{ message: string }>('/auth/email/change/request', { method: 'POST', body: JSON.stringify({ email }) }); }
export function confirmEmailChange(token: string): Promise<void> { return request<void>('/auth/email/change/confirm', { method: 'POST', body: JSON.stringify({ token }) }); }
export function changePassword(currentPassword: string, newPassword: string): Promise<void> { return request<void>('/users/me/password', { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) }); }

/**
 * Archivo: Backend/src/validators/validadoresAutenticacion.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo authValidators: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { isValidEmail } from '../utilidades/utilidadesUsuario.js';

const MAX_PASSWORD_LENGTH = 128;

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export function parseRegisterInput(body: unknown): RegisterInput | null {
  if (!body || typeof body !== 'object') return null;
  const input = body as Record<string, unknown>;
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';

  if (!name || name.length > 100 || email.length > 160 || !isValidEmail(email)
    || password.length < 8 || password.length > MAX_PASSWORD_LENGTH) {
    return null;
  }

  return { name, email, password };
}

export function parseLoginInput(body: unknown): LoginInput | null {
  if (!body || typeof body !== 'object') return null;
  const input = body as Record<string, unknown>;
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';

  if (!email || email.length > 160 || !isValidEmail(email)
    || password.length < 1 || password.length > MAX_PASSWORD_LENGTH) {
    return null;
  }

  return { email, password };
}

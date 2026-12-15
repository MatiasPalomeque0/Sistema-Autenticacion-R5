/**
 * Archivo: Backend/src/oauth/utilidadesProveedor.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo providerUtils: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { createHash, randomBytes } from 'node:crypto';
import { isValidEmail } from '../utilidades/utilidadesUsuario.js';
import { OAuthProviderError } from '../errors/erroresOAuth.js';

const EXTERNAL_REQUEST_TIMEOUT_MS = 8_000;

export interface TokenResponse {
  access_token?: string;
  id_token?: string;
}

export function createCodeVerifier(): string {
  return randomBytes(32).toString('base64url');
}

export function createCodeChallenge(verifier: string): string {
  return createHash('sha256').update(verifier).digest('base64url');
}

export function normalizeName(value: unknown, fallback: string): string {
  const name = typeof value === 'string' ? value.trim() : '';
  return (name || fallback).slice(0, 100);
}

export function normalizeAvatar(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 500) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : null;
  } catch {
    return null;
  }
}

export function normalizeEmail(value: unknown, verified = false): string | null {
  if (!verified || typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  return email.length <= 160 && isValidEmail(email) ? email : null;
}

export async function readJson<T>(response: globalThis.Response, errorMessage: string): Promise<T> {
  const data = await response.json().catch(() => null) as T | null;
  if (!response.ok || data === null) throw new OAuthProviderError(errorMessage);
  return data;
}

export async function fetchExternal(url: string | URL, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(EXTERNAL_REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new OAuthProviderError('El proveedor no respondió dentro del tiempo esperado.');
  }
}

export async function postForm<T>(
  url: string,
  form: Record<string, string>,
  headers: Record<string, string> = {},
): Promise<T> {
  const response = await fetchExternal(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...headers },
    body: new URLSearchParams(form),
  });
  return readJson<T>(response, 'El proveedor rechazó el intercambio de autorización.');
}

export async function getJson<T>(
  url: string,
  token: string,
  headers: Record<string, string> = {},
): Promise<T> {
  const response = await fetchExternal(url, {
    headers: { Authorization: `Bearer ${token}`, ...headers },
  });
  return readJson<T>(response, 'El proveedor no devolvió una identidad válida.');
}

export function callbackUrl(provider: string, backendUrl: string): string {
  return `${backendUrl}/api/auth/oauth/${provider}/callback`;
}

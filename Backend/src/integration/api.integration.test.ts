/**
 * Archivo: Backend/src/integration/api.integration.test.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo api.integration.test: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import assert from 'node:assert/strict';
import test from 'node:test';

const baseUrl = process.env.R5_BACKEND_URL ?? 'http://localhost:4102';
const trustedOrigin = process.env.R5_CLIENT_ORIGIN ?? 'http://localhost:5212';

async function request(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${baseUrl}${path}`, init);
}

async function skipIfUnavailable(t: { skip: (message: string) => void }): Promise<boolean> {
  try {
    const response = await request('/api/health');
    if (!response.ok) {
      t.skip(`Backend no disponible: HTTP ${response.status}`);
      return false;
    }
    return true;
  } catch {
    t.skip('Backend no disponible; iniciar R5 antes de ejecutar integración.');
    return false;
  }
}

test('integración: health y cabeceras de seguridad', async (t) => {
  if (!await skipIfUnavailable(t)) return;
  const response = await request('/api/health');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.deepEqual(await response.json(), { ok: true, service: 'sistema-usuarios-r5' });
});

test('integración: las rutas privadas rechazan solicitudes sin cookie', async (t) => {
  if (!await skipIfUnavailable(t)) return;
  const response = await request('/api/users/me');
  assert.equal(response.status, 401);
});

test('integración: valida entradas sin escribir en MySQL', async (t) => {
  if (!await skipIfUnavailable(t)) return;
  const response = await request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: trustedOrigin },
    body: JSON.stringify({ name: '', email: 'incorrecto', password: 'x' }),
  });
  if (response.status === 429) {
    t.skip('El limitador de registro ya estaba activo en la instancia reutilizada; reiniciar el Backend para repetir esta prueba limpia.');
    return;
  }
  assert.equal(response.status, 400);
});

test('integración: login inexistente devuelve respuesta genérica', async (t) => {
  if (!await skipIfUnavailable(t)) return;
  const response = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: trustedOrigin },
    body: JSON.stringify({ email: 'no-existe-r5@example.invalid', password: 'incorrecta' }),
  });
  assert.equal(response.status, 401);
});

test('integración: callback OAuth incompleto es rechazado', async (t) => {
  if (!await skipIfUnavailable(t)) return;
  const response = await request('/api/auth/oauth/google/callback?code=invalid&state=invalid', { redirect: 'manual' });
  assert.equal(response.status, 302);
  assert.match(response.headers.get('location') ?? '', /reason=state_mismatch/);
});

test('integración: origen no autorizado se rechaza en operaciones mutables', async (t) => {
  if (!await skipIfUnavailable(t)) return;
  const response = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'http://origen-no-autorizado.invalid' },
    body: JSON.stringify({ email: 'no-existe-r5@example.invalid', password: 'incorrecta' }),
  });
  assert.equal(response.status, 403);
});

test('integración: rate limiting de registro se activa', async (t) => {
  if (!await skipIfUnavailable(t)) return;
  let lastStatus = 0;
  for (let index = 0; index < 9; index += 1) {
    const response = await request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: trustedOrigin },
      body: JSON.stringify({ name: '', email: 'incorrecto', password: 'x' }),
    });
    lastStatus = response.status;
  }
  assert.equal(lastStatus, 429);
});

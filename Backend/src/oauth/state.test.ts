/**
 * Archivo: Backend/src/oauth/state.test.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo state.test: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  consumeOAuthState,
  createOAuthState,
  encodeOAuthState,
  getReturnPath,
  readOAuthState,
} from './state.js';

test('el estado OAuth firmado se puede leer y limita la ruta de retorno', () => {
  const state = createOAuthState('google', '/router/dashboard', { nonce: 'nonce-test' });
  const parsed = readOAuthState(`r5_oauth_state=${encodeOAuthState(state)}`);
  assert.equal(parsed?.provider, 'google');
  assert.equal(parsed?.returnPath, '/router/dashboard');
  assert.equal(getReturnPath('https://sitio-malicioso.example'), '/router/dashboard');
});

test('rechaza un estado manipulado y no permite reutilizarlo', () => {
  const state = createOAuthState('github', '/state');
  const encoded = encodeOAuthState(state);
  const separator = encoded.indexOf('.');
  const signature = encoded.slice(separator + 1);
  const alteredSignature = `${signature.startsWith('a') ? 'b' : 'a'}${signature.slice(1)}`;
  const tampered = `${encoded.slice(0, separator + 1)}${alteredSignature}`;
  assert.equal(readOAuthState(`r5_oauth_state=${tampered}`), undefined);
  assert.equal(consumeOAuthState(state), true);
  assert.equal(consumeOAuthState(state), false);
});

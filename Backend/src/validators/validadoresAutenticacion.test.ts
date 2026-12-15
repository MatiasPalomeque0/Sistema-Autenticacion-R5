/**
 * Archivo: Backend/src/validators/validadoresAutenticacion.test.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo authValidators.test: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import assert from 'node:assert/strict';
import test from 'node:test';
import { parseLoginInput, parseRegisterInput } from './validadoresAutenticacion.js';

test('acepta un registro válido y normaliza el email', () => {
  const result = parseRegisterInput({ name: '  Usuario  ', email: 'TEST@example.com', password: 'Password-123!' });
  assert.deepEqual(result, { name: 'Usuario', email: 'test@example.com', password: 'Password-123!' });
});

test('rechaza datos incompletos o contraseñas demasiado largas', () => {
  assert.equal(parseRegisterInput({ name: '', email: 'bad', password: '123' }), null);
  assert.equal(parseRegisterInput({ name: 'Usuario', email: 'a@b.com', password: 'a'.repeat(129) }), null);
});

test('valida el login sin transformar la contraseña', () => {
  assert.deepEqual(parseLoginInput({ email: ' USER@example.com ', password: 'Mi-Clave-123!' }), {
    email: 'user@example.com',
    password: 'Mi-Clave-123!',
  });
  assert.equal(parseLoginInput({ email: 'no-es-email', password: 'x' }), null);
});

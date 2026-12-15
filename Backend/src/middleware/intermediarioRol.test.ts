/**
 * Archivo: Backend/src/middleware/intermediarioRol.test.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo intermediarioRol.test: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import assert from 'node:assert/strict';
import test from 'node:test';
import { requireAdministrator } from './intermediarioRol.js';
test('el intermediario administrativo rechaza visitantes y usuarios comunes', () => { const denied: { status?: number } = {}; const response = { status(code: number) { denied.status = code; return this; }, json() {} } as never; requireAdministrator({} as never, response, () => { throw new Error('no debe continuar'); }); assert.equal(denied.status, 403); });
test('el intermediario administrativo permite únicamente el rol persistido', () => { let continued = false; requireAdministrator({ user: { role: 'administrador' } } as never, {} as never, () => { continued = true; }); assert.equal(continued, true); });

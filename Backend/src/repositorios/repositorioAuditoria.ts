/**
 * Archivo: Backend/src/repositorios/repositorioAuditoria.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo repositorioAuditoria: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { pool } from '../config/database.js';
export async function writeAuditLog(actorUserId: number, affectedUserId: number | null, action: string, result = 'ok'): Promise<void> { await pool.execute('INSERT INTO audit_logs (actor_user_id, affected_user_id, action, result) VALUES (?, ?, ?, ?)', [actorUserId, affectedUserId, action, result]); }
export async function listAuditLogs(): Promise<unknown[]> { const [rows] = await pool.execute('SELECT id, actor_user_id, affected_user_id, action, result, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 200'); return rows as unknown[]; }

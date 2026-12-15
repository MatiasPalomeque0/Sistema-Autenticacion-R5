/**
 * Archivo: Backend/src/repositorios/repositorioDesafios.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo repositorioDesafios: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { createHash } from 'node:crypto';
import { pool } from '../config/database.js';
import type { RowDataPacket } from 'mysql2';

export type ChallengeType = 'email_verification' | 'password_reset' | 'email_change';
export function hashChallenge(token: string): string { return createHash('sha256').update(token).digest('hex'); }
export async function createChallenge(userId: number | null, email: string, type: ChallengeType, token: string, expiresAt: Date): Promise<void> {
  await pool.execute('INSERT INTO auth_challenges (user_id, email, type, token_hash, expires_at) VALUES (?, ?, ?, ?, ?)', [userId, email, type, hashChallenge(token), expiresAt]);
}
export async function consumeChallenge(token: string, type: ChallengeType): Promise<{ id: number; user_id: number | null; email: string } | null> {
  const [rows] = await pool.execute<(RowDataPacket & { id: number; user_id: number | null; email: string })[]>('SELECT id, user_id, email FROM auth_challenges WHERE token_hash = ? AND type = ? AND consumed_at IS NULL AND expires_at > CURRENT_TIMESTAMP LIMIT 1', [hashChallenge(token), type]);
  const challenge = rows[0]; if (!challenge) return null;
  const [result] = await pool.execute('UPDATE auth_challenges SET consumed_at = CURRENT_TIMESTAMP WHERE id = ? AND consumed_at IS NULL', [challenge.id]);
  return Number((result as { affectedRows?: number }).affectedRows) === 1 ? challenge : null;
}

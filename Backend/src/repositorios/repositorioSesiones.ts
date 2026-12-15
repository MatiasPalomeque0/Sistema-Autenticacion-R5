/** Persistencia y revocación individual o global de sesiones del R5. */
import { pool } from '../config/database.js';
import type { AuthMethod } from '../types/usuario.js';
import type { RowDataPacket } from 'mysql2';
export async function registerSession(userId: number, tokenId: string, authMethod: AuthMethod, expiresAt: Date): Promise<void> { await pool.execute('INSERT INTO user_sessions (user_id, token_id, auth_method, expires_at) VALUES (?, ?, ?, ?)', [userId, tokenId, authMethod, expiresAt]); }
export async function isSessionActive(tokenId: string, userId: number): Promise<boolean> { const [rows] = await pool.execute<(RowDataPacket & { active: number })[]>('SELECT 1 AS active FROM user_sessions s INNER JOIN users u ON u.id = s.user_id WHERE s.token_id = ? AND s.user_id = ? AND s.revoked_at IS NULL AND s.expires_at > CURRENT_TIMESTAMP AND u.is_active = TRUE LIMIT 1', [tokenId, userId]); return rows.length > 0; }
export async function revokeSession(tokenId: string): Promise<void> { await pool.execute('UPDATE user_sessions SET revoked_at = CURRENT_TIMESTAMP WHERE token_id = ? AND revoked_at IS NULL', [tokenId]); }
export async function revokeAllUserSessions(userId: number): Promise<void> { await pool.execute('UPDATE user_sessions SET revoked_at = CURRENT_TIMESTAMP WHERE user_id = ? AND revoked_at IS NULL', [userId]); }

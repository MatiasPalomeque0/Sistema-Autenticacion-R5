/**
 * Archivo: Backend/src/repositorios/repositorioUsuarios.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo userRepository: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import type { ResultSetHeader } from 'mysql2';
import type { RowDataPacket } from 'mysql2';
import { pool } from '../config/database.js';
import type { PublicUserRow, UserRow } from '../types/usuario.js';

export async function createPasswordUser(name: string, email: string, passwordHash: string): Promise<UserRow> {
  const [result] = await pool.execute<ResultSetHeader>(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [name, email, passwordHash],
  );
  const [rows] = await pool.execute<UserRow[]>('SELECT * FROM users WHERE id = ?', [result.insertId]);
  return rows[0];
}

export async function findUserByEmail(email: string): Promise<UserRow | undefined> {
  const [rows] = await pool.execute<UserRow[]>('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
  return rows[0];
}

export async function findPublicUserById(id: number): Promise<PublicUserRow | undefined> {
  const [rows] = await pool.execute<PublicUserRow[]>(
    'SELECT * FROM users WHERE id = ? LIMIT 1',
    [id],
  );
  return rows[0];
}

export async function listUsers(): Promise<PublicUserRow[]> {
  const [rows] = await pool.execute<PublicUserRow[]>(
    'SELECT id, name, email, avatar_url, created_at, role, is_active FROM users ORDER BY created_at DESC',
  );
  return rows;
}

export async function findUserById(id: number): Promise<UserRow | undefined> {
  const [rows] = await pool.execute<UserRow[]>('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
  return rows[0];
}

export async function updateUserRole(id: number, role: 'usuario' | 'administrador'): Promise<void> {
  await pool.execute('UPDATE users SET role = ? WHERE id = ?', [role, id]);
}

export async function updateUserStatus(id: number, isActive: boolean): Promise<void> {
  await pool.execute('UPDATE users SET is_active = ? WHERE id = ?', [isActive, id]);
}

export async function countActiveAdministrators(): Promise<number> {
  const [rows] = await pool.execute<(RowDataPacket & { total: number })[]>('SELECT COUNT(*) AS total FROM users WHERE role = \'administrador\' AND is_active = TRUE');
  return Number(rows[0]?.total ?? 0);
}

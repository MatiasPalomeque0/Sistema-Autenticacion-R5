/**
 * Archivo: Backend/src/repositorios/repositorioOAuth.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo oauthRepository: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../config/database.js';
import { OAuthEmailConflictError } from '../errors/erroresOAuth.js';
import type { OAuthIdentity } from '../oauth/types.js';

interface LinkedUserRow extends RowDataPacket {
  oauth_account_id: number;
  id: number;
}

export async function findOrCreateOAuthUser(identity: OAuthIdentity): Promise<number> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [linkedRows] = await connection.execute<LinkedUserRow[]>(
      `SELECT oa.id AS oauth_account_id, u.id
       FROM oauth_accounts oa
       INNER JOIN users u ON u.id = oa.user_id
       WHERE oa.provider = ? AND oa.provider_user_id = ?
       LIMIT 1 FOR UPDATE`,
      [identity.provider, identity.providerUserId],
    );
    const linkedUser = linkedRows[0];

    if (linkedUser) {
      await connection.execute(
        'UPDATE oauth_accounts SET email_provider = ?, avatar_url = ? WHERE id = ?',
        [identity.email, identity.avatarUrl, linkedUser.oauth_account_id],
      );
      if (identity.avatarUrl) {
        await connection.execute('UPDATE users SET avatar_url = ? WHERE id = ?', [identity.avatarUrl, linkedUser.id]);
      }
      await connection.commit();
      return linkedUser.id;
    }

    if (identity.email) {
      const [emailRows] = await connection.execute<RowDataPacket[]>(
        'SELECT id FROM users WHERE email = ? LIMIT 1 FOR UPDATE',
        [identity.email],
      );
      if (emailRows[0]) throw new OAuthEmailConflictError('Ya existe una cuenta con este correo.');
    }

    const [userResult] = await connection.execute<ResultSetHeader>(
      'INSERT INTO users (name, email, password_hash, avatar_url) VALUES (?, ?, ?, ?)',
      [identity.name, identity.email, null, identity.avatarUrl],
    );
    await connection.execute(
      'INSERT INTO oauth_accounts (user_id, provider, provider_user_id, email_provider, avatar_url) VALUES (?, ?, ?, ?, ?)',
      [userResult.insertId, identity.provider, identity.providerUserId, identity.email, identity.avatarUrl],
    );
    await connection.commit();
    return userResult.insertId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

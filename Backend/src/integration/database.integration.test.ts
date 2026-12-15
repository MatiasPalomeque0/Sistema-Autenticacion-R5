/**
 * Archivo: Backend/src/integration/database.integration.test.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo database.integration.test: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import assert from 'node:assert/strict';
import test from 'node:test';
import mysql from 'mysql2/promise';
import type { RowDataPacket } from 'mysql2';

interface DatabaseRow extends RowDataPacket {
  database_name: string;
  port: number;
}

interface TableRow extends RowDataPacket {
  TABLE_NAME: string;
}

interface ConstraintRow extends RowDataPacket {
  CONSTRAINT_NAME: string;
}

interface ForeignKeyRow extends RowDataPacket {
  REFERENCED_TABLE_NAME: string;
}

interface CountRow extends RowDataPacket {
  users_count: number;
  oauth_count: number;
}

test('integración MySQL: verifica únicamente estructura y conteos de R5', async (t) => {
  const integrationDb = process.env.R5_INTEGRATION_DB_USER
    ? {
        host: process.env.R5_INTEGRATION_DB_HOST ?? '127.0.0.1',
        port: Number(process.env.R5_INTEGRATION_DB_PORT ?? 3308),
        user: process.env.R5_INTEGRATION_DB_USER,
        password: process.env.R5_INTEGRATION_DB_PASSWORD ?? '',
        database: process.env.R5_INTEGRATION_DB_NAME ?? 'sistema_usuarios_r5_test',
      }
    : null;
  if (!integrationDb) {
    t.skip('Definir R5_INTEGRATION_DB_* para ejecutar contra una base aislada.');
    return;
  }
  const connection = await mysql.createConnection(integrationDb);
  try {
    const [databaseRows] = await connection.query<DatabaseRow[]>(
      'SELECT DATABASE() AS database_name, @@port AS port',
    );
    assert.equal(databaseRows[0]?.database_name, integrationDb.database);
    assert.equal(Number(databaseRows[0]?.port), Number(integrationDb.port));

    const [tableRows] = await connection.query<TableRow[]>(
      `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('users', 'oauth_accounts')`,
    );
    assert.deepEqual(tableRows.map((row) => row.TABLE_NAME).sort(), ['oauth_accounts', 'users']);

    const [uniqueRows] = await connection.query<ConstraintRow[]>(
      `SELECT CONSTRAINT_NAME FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'oauth_accounts'
       AND CONSTRAINT_TYPE = 'UNIQUE'`,
    );
    const uniqueNames = uniqueRows.map((row) => row.CONSTRAINT_NAME);
    assert.ok(uniqueNames.includes('uq_oauth_provider_user'));
    assert.ok(uniqueNames.includes('uq_oauth_user_provider'));

    const [foreignRows] = await connection.query<ForeignKeyRow[]>(
      `SELECT REFERENCED_TABLE_NAME FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'oauth_accounts'
       AND REFERENCED_TABLE_NAME = 'users'`,
    );
    assert.equal(foreignRows.length, 1);

    const [countRows] = await connection.query<CountRow[]>(
      `SELECT
        (SELECT COUNT(*) FROM users) AS users_count,
        (SELECT COUNT(*) FROM oauth_accounts) AS oauth_count`,
    );
    assert.equal(Number(countRows[0]?.users_count), Number(process.env.R5_INTEGRATION_USERS ?? 0));
    assert.equal(Number(countRows[0]?.oauth_count), 0);
  } finally {
    await connection.end();
  }
});

test('integración MySQL: CRUD aislado conserva integridad referencial', async (t) => {
  const integrationDb = process.env.R5_INTEGRATION_DB_USER
    ? { host: process.env.R5_INTEGRATION_DB_HOST ?? '127.0.0.1', port: Number(process.env.R5_INTEGRATION_DB_PORT ?? 3308), user: process.env.R5_INTEGRATION_DB_USER, password: process.env.R5_INTEGRATION_DB_PASSWORD ?? '', database: process.env.R5_INTEGRATION_DB_NAME ?? 'sistema_usuarios_r5_test' }
    : null;
  if (!integrationDb) { t.skip('Definir R5_INTEGRATION_DB_* para ejecutar CRUD aislado.'); return; }
  const connection = await mysql.createConnection(integrationDb);
  try {
    const [insert] = await connection.execute<import('mysql2').ResultSetHeader>('INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?)', ['Fixture Integración', `fixture-${Date.now()}@example.invalid`, 'hash-no-utilizable', 'usuario', 1]);
    const id = insert.insertId;
    await connection.execute('UPDATE users SET name = ? WHERE id = ?', ['Fixture Integración Editada', id]);
    const [rows] = await connection.query<RowDataPacket[]>('SELECT name FROM users WHERE id = ?', [id]);
    assert.equal(rows[0]?.name, 'Fixture Integración Editada');
    await connection.execute('DELETE FROM users WHERE id = ?', [id]);
    const [remaining] = await connection.query<RowDataPacket[]>('SELECT id FROM users WHERE id = ?', [id]);
    assert.equal(remaining.length, 0);
  } finally { await connection.end(); }
});

test('integración MySQL: una sesión OAuth queda activa y puede revocarse', async (t) => {
  const integrationDb = process.env.R5_INTEGRATION_DB_USER
    ? { host: process.env.R5_INTEGRATION_DB_HOST ?? '127.0.0.1', port: Number(process.env.R5_INTEGRATION_DB_PORT ?? 3308), user: process.env.R5_INTEGRATION_DB_USER, password: process.env.R5_INTEGRATION_DB_PASSWORD ?? '', database: process.env.R5_INTEGRATION_DB_NAME ?? 'sistema_usuarios_r5_test' }
    : null;
  if (!integrationDb) { t.skip('Definir R5_INTEGRATION_DB_* para verificar sesiones aisladas.'); return; }
  const connection = await mysql.createConnection(integrationDb);
  const correo = `oauth-session-${Date.now()}@example.invalid`;
  let userId = 0;
  try {
    const [user] = await connection.execute<import('mysql2').ResultSetHeader>('INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?)', ['Fixture OAuth', correo, null, 'usuario', 1]);
    userId = user.insertId;
    const tokenId = `fixture-${Date.now()}-oauth`;
    await connection.execute('INSERT INTO user_sessions (user_id, token_id, auth_method, expires_at) VALUES (?, ?, ?, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 1 HOUR))', [userId, tokenId, 'google']);
    const [active] = await connection.query<RowDataPacket[]>('SELECT id FROM user_sessions WHERE user_id = ? AND token_id = ? AND revoked_at IS NULL AND expires_at > CURRENT_TIMESTAMP', [userId, tokenId]);
    assert.equal(active.length, 1);
    await connection.execute('UPDATE user_sessions SET revoked_at = CURRENT_TIMESTAMP WHERE token_id = ?', [tokenId]);
    const [revoked] = await connection.query<RowDataPacket[]>('SELECT id FROM user_sessions WHERE token_id = ? AND revoked_at IS NULL', [tokenId]);
    assert.equal(revoked.length, 0);
  } finally {
    if (userId) await connection.execute('DELETE FROM users WHERE id = ?', [userId]);
    await connection.end();
  }
});

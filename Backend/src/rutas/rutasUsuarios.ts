/**
 * Archivo: Backend/src/rutas/rutasUsuarios.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo userRoutes: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { Router } from 'express';
import { requireAuth } from '../middleware/intermediarioAutenticacion.js';
import type { AuthenticatedRequest } from '../types/usuario.js';
import { findPublicUserById } from '../repositorios/repositorioUsuarios.js';
import { isDatabaseUnavailable, toPublicUser } from '../utilidades/utilidadesUsuario.js';
import bcrypt from 'bcryptjs';
import { revokeAllUserSessions } from '../repositorios/repositorioSesiones.js';
import { pool } from '../config/database.js';
import type { RowDataPacket } from 'mysql2';

export const userRouter = Router();
userRouter.use(requireAuth);

userRouter.get('/me', async (req, res) => {
  const requestWithUser = req as typeof req & AuthenticatedRequest;
  const userId = requestWithUser.user?.id;

  if (!userId) {
    res.status(401).json({ message: 'Sesión inválida.' });
    return;
  }

  try {
    const user = await findPublicUserById(userId);
    if (!user) {
      res.status(404).json({ message: 'Usuario no encontrado.' });
      return;
    }
    res.json({ user: toPublicUser(user, requestWithUser.user?.authMethod ?? 'password') });
  } catch (error: unknown) {
    if (isDatabaseUnavailable(error)) {
      res.status(503).json({ message: 'La base de datos no está disponible.' });
      return;
    }
    res.status(500).json({ message: 'No se pudo obtener el usuario.' });
  }
});

userRouter.post('/me/password', async (req, res) => {
  const requestWithUser = req as typeof req & AuthenticatedRequest;
  const userId = requestWithUser.user?.id;
  const current = String(req.body?.currentPassword ?? '');
  const next = String(req.body?.newPassword ?? '');
  if (!userId || next.length < 15 || next.length > 128) {
    res.status(400).json({ message: 'La nueva contraseña debe tener entre 15 y 128 caracteres.' });
    return;
  }
  try {
    const user = await findPublicUserById(userId);
    const [rows] = await pool.execute<(RowDataPacket & { password_hash: string | null })[]>(
      'SELECT password_hash FROM users WHERE id = ? LIMIT 1', [userId],
    );
    if (!user || !rows[0]?.password_hash || !(await bcrypt.compare(current, rows[0].password_hash))) {
      res.status(401).json({ message: 'La contraseña actual no es correcta.' });
      return;
    }
    const hash = await bcrypt.hash(next, 12);
    await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [hash, userId]);
    await revokeAllUserSessions(userId);
    res.status(204).send();
  } catch (error: unknown) {
    if (isDatabaseUnavailable(error)) { res.status(503).json({ message: 'La base de datos no está disponible.' }); return; }
    res.status(500).json({ message: 'No se pudo cambiar la contraseña.' });
  }
});

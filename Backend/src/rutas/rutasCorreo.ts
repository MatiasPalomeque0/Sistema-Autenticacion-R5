/**
 * Archivo: Backend/src/rutas/rutasCorreo.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo rutasCorreo: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { requireAuth } from '../middleware/intermediarioAutenticacion.js';
import { createChallenge, consumeChallenge } from '../repositorios/repositorioDesafios.js';
import { findUserByEmail } from '../repositorios/repositorioUsuarios.js';
import { revokeAllUserSessions } from '../repositorios/repositorioSesiones.js';
import { pool } from '../config/database.js';
import { sendLocalEmail } from '../services/servicioCorreo.js';
import { isValidEmail, isDatabaseUnavailable } from '../utilidades/utilidadesUsuario.js';

export const correoRouter = Router();
const limit = new Map<string, number>();
function limitado(key: string): boolean { const now = Date.now(); const previous = limit.get(key) ?? 0; if (previous > now - 60_000) return true; limit.set(key, now); return false; }
function token(): string { return randomBytes(32).toString('hex'); }

correoRouter.post('/verification/request', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!isValidEmail(email) || limitado(`verify:${req.ip}`)) { res.status(202).json({ message: 'Si la cuenta es válida, recibirás un correo.' }); return; }
  try { const user = await findUserByEmail(email); if (user && !user.email_verified_at) { const value = token(); await createChallenge(user.id, email, 'email_verification', value, new Date(Date.now() + 24 * 60 * 60 * 1000)); await sendLocalEmail(email, 'Verificación de correo R5', `Confirmá tu cuenta con este token: ${value}`); } } catch (error) { if (!isDatabaseUnavailable(error)) console.error('No se pudo enviar verificación local:', error); }
  res.status(202).json({ message: 'Si la cuenta es válida, recibirás un correo.' });
});

correoRouter.post('/verification/confirm', async (req, res) => {
  const challenge = await consumeChallenge(String(req.body?.token ?? ''), 'email_verification');
  if (!challenge?.user_id) { res.status(400).json({ message: 'El enlace no es válido o expiró.' }); return; }
  await pool.execute('UPDATE users SET email_verified_at = CURRENT_TIMESTAMP WHERE id = ?', [challenge.user_id]);
  res.status(204).send();
});

correoRouter.post('/password/request', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const generic = { message: 'Si la cuenta es válida, recibirás instrucciones.' };
  if (!isValidEmail(email) || limitado(`reset:${req.ip}`)) { res.status(202).json(generic); return; }
  try { const user = await findUserByEmail(email); if (user?.password_hash) { const value = token(); await createChallenge(user.id, email, 'password_reset', value, new Date(Date.now() + 15 * 60 * 1000)); await sendLocalEmail(email, 'Recuperación de contraseña R5', `Restablecé tu contraseña con este token: ${value}`); } } catch (error) { if (!isDatabaseUnavailable(error)) console.error('No se pudo enviar recuperación local:', error); }
  res.status(202).json(generic);
});

correoRouter.post('/password/reset', async (req, res) => {
  const value = String(req.body?.token ?? ''); const next = String(req.body?.newPassword ?? '');
  if (next.length < 15 || next.length > 128) { res.status(400).json({ message: 'La contraseña debe tener entre 15 y 128 caracteres.' }); return; }
  const challenge = await consumeChallenge(value, 'password_reset'); if (!challenge?.user_id) { res.status(400).json({ message: 'El enlace no es válido o expiró.' }); return; }
  const hash = await bcrypt.hash(next, 12); await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [hash, challenge.user_id]); await revokeAllUserSessions(challenge.user_id); res.status(204).send();
});

correoRouter.post('/email/change/request', requireAuth, async (req, res) => {
  const userId = (req as typeof req & { user?: { id: number } }).user?.id; const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!userId || !isValidEmail(email)) { res.status(400).json({ message: 'El nuevo correo no es válido.' }); return; }
  const existing = await findUserByEmail(email); if (existing && existing.id !== userId) { res.status(409).json({ message: 'No se pudo cambiar el correo.' }); return; }
  const value = token(); await createChallenge(userId, email, 'email_change', value, new Date(Date.now() + 30 * 60 * 1000)); await sendLocalEmail(email, 'Confirmación de correo R5', `Confirmá el cambio con este token: ${value}`); res.status(202).json({ message: 'Revisá el nuevo correo para confirmar el cambio.' });
});

correoRouter.post('/email/change/confirm', requireAuth, async (req, res) => {
  const userId = (req as typeof req & { user?: { id: number } }).user?.id; const challenge = await consumeChallenge(String(req.body?.token ?? ''), 'email_change');
  if (!userId || !challenge || challenge.user_id !== userId) { res.status(400).json({ message: 'El enlace no es válido o expiró.' }); return; }
  await pool.execute('UPDATE users SET email = ?, email_verified_at = CURRENT_TIMESTAMP WHERE id = ?', [challenge.email, userId]); res.status(204).send();
});

/**
 * Archivo: Backend/src/rutas/rutasAdministracion.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo adminRoutes: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { Router } from 'express';
import { requireAuth } from '../middleware/intermediarioAutenticacion.js';
import { requireAdministrator } from '../middleware/intermediarioRol.js';
import type { AuthenticatedRequest, UserRole } from '../types/usuario.js';
import { countActiveAdministrators, findUserById, listUsers, updateUserRole, updateUserStatus } from '../repositorios/repositorioUsuarios.js';
import { listAuditLogs, writeAuditLog } from '../repositorios/repositorioAuditoria.js';
import { toPublicUser } from '../utilidades/utilidadesUsuario.js';

export const adminRouter = Router();
adminRouter.use(requireAuth, requireAdministrator);

adminRouter.get('/users', async (_req, res) => {
  const users = await listUsers();
  res.json({ users: users.map((user) => toPublicUser(user)) });
});

adminRouter.patch('/users/:id/role', async (req, res) => {
  const id = Number(req.params.id);
  const role = req.body?.role as UserRole;
  if (!Number.isSafeInteger(id) || !['usuario', 'administrador'].includes(role)) {
    res.status(400).json({ message: 'El identificador o rol no es válido.' });
    return;
  }
  const target = await findUserById(id);
  if (!target) { res.status(404).json({ message: 'Usuario no encontrado.' }); return; }
  const actor = (req as unknown as Request & AuthenticatedRequest).user;
  if (target.role === 'administrador' && role !== 'administrador' && target.is_active && await countActiveAdministrators() <= 1) {
    res.status(409).json({ message: 'No se puede degradar al último administrador activo.' });
    return;
  }
  await updateUserRole(id, role);
  await writeAuditLog(actor!.id, id, `cambio_rol:${role}`);
  res.status(204).send();
});

adminRouter.patch('/users/:id/status', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || typeof req.body?.isActive !== 'boolean') {
    res.status(400).json({ message: 'El identificador o estado no es válido.' });
    return;
  }
  const target = await findUserById(id);
  if (!target) { res.status(404).json({ message: 'Usuario no encontrado.' }); return; }
  const actor = (req as unknown as Request & AuthenticatedRequest).user;
  if (target.role === 'administrador' && target.is_active && req.body.isActive === false && await countActiveAdministrators() <= 1) {
    res.status(409).json({ message: 'No se puede desactivar al último administrador activo.' });
    return;
  }
  await updateUserStatus(id, req.body.isActive);
  await writeAuditLog(actor!.id, id, req.body.isActive ? 'activar_usuario' : 'desactivar_usuario');
  res.status(204).send();
});

adminRouter.get('/audit', async (_req, res) => {
  res.json({ entries: await listAuditLogs() });
});

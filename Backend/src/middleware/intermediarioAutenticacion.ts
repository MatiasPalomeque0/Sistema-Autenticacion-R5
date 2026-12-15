/**
 * Archivo: Backend/src/middleware/intermediarioAutenticacion.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo authMiddleware: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import type { NextFunction, Request, Response } from 'express';
import { isAuthMethod, type AuthenticatedRequest, type PublicUser } from '../types/usuario.js';
import { readSessionCookie } from '../utilidades/sesiones.js';
import { verifySessionToken } from '../utilidades/sesionesToken.js';
import { findUserById } from '../repositorios/repositorioUsuarios.js';
import { isSessionActive } from '../repositorios/repositorioSesiones.js';
import { env } from '../config/env.js';

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = readSessionCookie(req.header('Cookie'));

  if (!token) {
    res.status(401).json({ message: 'Se requiere autenticación.' });
    return;
  }

  try {
    const payload = verifySessionToken(token);
    const userId = Number(payload.sub);

    if (!payload.sub || !Number.isSafeInteger(userId) || userId <= 0) {
      throw new Error('Identificador de usuario inválido.');
    }

    if (!isAuthMethod(payload.authMethod)) {
      throw new Error('Método de autenticación inválido.');
    }

    const storedUser = await findUserById(userId);
    if (!storedUser || storedUser.is_active === false) {
      res.status(401).json({ message: 'La sesión no es válida o expiró.' });
      return;
    }
    if (env.sessionStore === 'database' && !(await isSessionActive(payload.jti, userId))) {
      res.status(401).json({ message: 'La sesión no es válida o expiró.' });
      return;
    }
    const requestWithUser = req as Request & AuthenticatedRequest;
    requestWithUser.user = {
      id: userId,
      name: storedUser.name,
      email: storedUser.email,
      avatarUrl: storedUser.avatar_url,
      createdAt: storedUser.created_at.toISOString(),
      authMethod: payload.authMethod,
      role: storedUser.role ?? 'usuario',
      isActive: storedUser.is_active ?? true,
    } satisfies PublicUser;
    next();
  } catch {
    res.status(401).json({ message: 'La sesión no es válida o expiró.' });
  }
}

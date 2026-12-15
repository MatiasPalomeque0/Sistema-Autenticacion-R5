/**
 * Archivo: Backend/src/middleware/intermediarioRol.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo intermediarioRol: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import type { NextFunction, Request, Response } from 'express';
import type { AuthenticatedRequest } from '../types/usuario.js';
/** Restringe operaciones sensibles al rol persistido por el servidor. */
export function requireAdministrator(req: Request, res: Response, next: NextFunction): void { const user = (req as Request & AuthenticatedRequest).user; if (!user || user.role !== 'administrador') { res.status(403).json({ message: 'No tenés permisos para realizar esta operación.' }); return; } next(); }

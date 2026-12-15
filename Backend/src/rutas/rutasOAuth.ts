/**
 * Archivo: Backend/src/rutas/rutasOAuth.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo oauthRoutes: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { Router } from 'express';
import { handleOAuthCallback, startOAuth } from '../controllers/controladorOAuth.js';
import { createRateLimiter } from '../middleware/security.js';

export const oauthRouter = Router();

oauthRouter.use(createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Demasiados intentos de autenticación externa. Esperá unos minutos.',
}));

oauthRouter.get('/:provider', startOAuth);
oauthRouter.get('/:provider/callback', handleOAuthCallback);

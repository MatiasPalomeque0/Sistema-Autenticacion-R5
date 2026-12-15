/**
 * Archivo: Backend/src/rutas/rutasOAuth.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo oauthRoutes: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { Router } from 'express';
import { handleOAuthCallback, startOAuth } from '../controllers/controladorOAuth.js';
import { env } from '../config/env.js';
import { createRateLimiter } from '../middleware/security.js';

export const oauthRouter = Router();

oauthRouter.use(createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Demasiados intentos de autenticación externa. Esperá unos minutos.',
  onLimit: (req, res, retryAfterSeconds) => {
    const returnTo = req.query.returnTo === '/state' ? '/state' : '/router/login';
    const url = new URL(returnTo, env.frontendUrl);
    url.searchParams.set('oauth', 'error');
    url.searchParams.set('reason', 'rate_limited');
    url.searchParams.set('retryAfter', String(retryAfterSeconds));
    res.redirect(url.toString());
  },
}));

oauthRouter.get('/:provider', startOAuth);
oauthRouter.get('/:provider/callback', handleOAuthCallback);

/**
 * Archivo: Backend/src/middleware/security.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo security: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';

interface RateLimitOptions {
  windowMs: number;
  max: number;
  message: string;
  onLimit?: (req: Request, res: Response, retryAfterSeconds: number) => void;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

/**
 * Limitador deliberadamente simple para la instancia local de R5.
 * Para varias instancias deberá reemplazarse por un almacén compartido.
 */
export function createRateLimiter(options: RateLimitOptions) {
  const entries = new Map<string, RateLimitEntry>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const key = req.ip ?? req.socket.remoteAddress ?? 'unknown';
    const current = entries.get(key);

    if (!current || current.resetAt <= now) {
      entries.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    current.count += 1;
    if (current.count > options.max) {
      const retryAfterSeconds = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      if (options.onLimit) {
        options.onLimit(req, res, retryAfterSeconds);
        return;
      }
      res.status(429).json({ message: options.message, retryAfterSeconds });
      return;
    }

    next();
  };
}

export function securityHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  if (env.cookieSecure) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
}

export function trustedOriginGuard(req: Request, res: Response, next: NextFunction): void {
  const isStateChanging = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
  const origin = req.header('Origin');

  if (isStateChanging && origin && !env.clientOrigins.includes(origin)) {
    res.status(403).json({ message: 'Origen de solicitud no autorizado.' });
    return;
  }

  next();
}

/**
 * CSRF defensivo para cookies: los navegadores modernos envían Origin en
 * formularios/fetch; una mutación sin ese encabezado se rechaza para impedir
 * solicitudes cross-site fabricadas. Las peticiones GET y OAuth callback no
 * modifican estado y quedan fuera de este control.
 */
export function csrfGuard(req: Request, res: Response, next: NextFunction): void {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) { next(); return; }
  const origin = req.header('Origin');
  if (!origin || !env.clientOrigins.includes(origin)) {
    res.status(403).json({ message: 'La solicitud no contiene una protección CSRF válida.' });
    return;
  }
  next();
}

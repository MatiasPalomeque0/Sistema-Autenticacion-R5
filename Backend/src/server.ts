/**
 * Archivo: Backend/src/server.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo server: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import cors from 'cors';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { env } from './config/env.js';
import { authRouter } from './rutas/rutasAutenticacion.js';
import { userRouter } from './rutas/rutasUsuarios.js';
import { adminRouter } from './rutas/rutasAdministracion.js';
import { correoRouter } from './rutas/rutasCorreo.js';
import { createRateLimiter, csrfGuard, securityHeaders } from './middleware/security.js';

const app = express();

app.disable('x-powered-by');
app.use(securityHeaders);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || env.clientOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(null, false);
  },
  credentials: true,
}));
app.use(express.json({ limit: '20kb' }));
app.use(csrfGuard);

app.use('/api', createRateLimiter({
  windowMs: 60 * 1000,
  max: 120,
  message: 'Se alcanzó el límite temporal de solicitudes.',
}));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'sistema-usuarios-r5' });
});

app.use('/api/auth', authRouter);
app.use('/api/auth', correoRouter);
app.use('/api/users', userRouter);
app.use('/api/admin', adminRouter);

app.use((_req, res) => {
  res.status(404).json({ message: 'Recurso no encontrado.' });
});

app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof SyntaxError) {
    res.status(400).json({ message: 'La solicitud contiene un JSON inválido.' });
    return;
  }

  console.error('Error interno de la API:', error);
  res.status(500).json({ message: 'Ocurrió un error interno.' });
});

export { app };

if (process.env.NODE_ENV !== 'test') {
  app.listen(env.port, () => {
    console.log(`API disponible en http://localhost:${env.port}`);
  });
}

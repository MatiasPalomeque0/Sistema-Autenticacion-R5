/**
 * Archivo: Backend/src/rutas/rutasAutenticacion.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo authRoutes: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { isDatabaseUnavailable, toPublicUser } from '../utilidades/utilidadesUsuario.js';
import { clearSessionCookie, readSessionCookie, setSessionCookie } from '../utilidades/sesiones.js';
import { createSessionToken, revokeSessionToken } from '../utilidades/sesionesToken.js';
import { verifySessionToken } from '../utilidades/sesionesToken.js';
import { registerSession, revokeSession } from '../repositorios/repositorioSesiones.js';
import { env } from '../config/env.js';
import { oauthRouter } from './rutasOAuth.js';
import { createRateLimiter, trustedOriginGuard } from '../middleware/security.js';
import { parseLoginInput, parseRegisterInput } from '../validators/validadoresAutenticacion.js';
import { createPasswordUser, findUserByEmail } from '../repositorios/repositorioUsuarios.js';

export const authRouter = Router();

authRouter.use(trustedOriginGuard);

const loginRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Demasiados intentos. Esperá unos minutos antes de volver a intentar.',
});

const registerRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 8,
  message: 'Demasiados registros desde este origen. Esperá unos minutos.',
});

async function issueSession(res: Parameters<typeof setSessionCookie>[0], userId: number, method: 'password'): Promise<void> {
  const token = createSessionToken(userId, method);
  if (env.sessionStore === 'database') {
    const claims = verifySessionToken(token);
    await registerSession(userId, claims.jti, method, new Date(claims.exp * 1000));
  }
  setSessionCookie(res, token);
}

authRouter.post('/register', registerRateLimit, async (req, res) => {
  const input = parseRegisterInput(req.body);

  if (!input) {
    res.status(400).json({ message: 'Revisá el nombre, el email y la contraseña de al menos 8 caracteres.' });
    return;
  }

  try {
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await createPasswordUser(input.name, input.email, passwordHash);

    await issueSession(res, user.id, 'password');
    res.status(201).json({ user: toPublicUser(user, 'password') });
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ message: 'Ya existe un usuario con ese email.' });
      return;
    }
    if (isDatabaseUnavailable(error)) {
      res.status(503).json({ message: 'La base de datos no está disponible.' });
      return;
    }
    res.status(500).json({ message: 'No se pudo registrar el usuario.' });
  }
});

authRouter.post('/login', loginRateLimit, async (req, res) => {
  const input = parseLoginInput(req.body);

  if (!input) {
    res.status(400).json({ message: 'Ingresá un email válido y una contraseña.' });
    return;
  }

  try {
    const user = await findUserByEmail(input.email);
    const passwordMatches = user?.password_hash ? await bcrypt.compare(input.password, user.password_hash) : false;

    if (!user || !passwordMatches) {
      res.status(401).json({ message: 'Email o contraseña incorrectos.' });
      return;
    }

    await issueSession(res, user.id, 'password');
    res.json({ user: toPublicUser(user, 'password') });
  } catch (error: unknown) {
    if (isDatabaseUnavailable(error)) {
      res.status(503).json({ message: 'La base de datos no está disponible.' });
      return;
    }
    res.status(500).json({ message: 'No se pudo iniciar sesión.' });
  }
});

authRouter.post('/logout', async (req, res) => {
  const token = readSessionCookie(req.header('Cookie'));
  if (token) {
    try {
      const claims = verifySessionToken(token);
      if (env.sessionStore === 'database') await revokeSession(claims.jti);
    } catch {
      // El token ya era inválido; igualmente se limpia la cookie.
    }
    revokeSessionToken(token);
  }
  clearSessionCookie(res);
  res.status(204).send();
});

authRouter.use('/oauth', oauthRouter);

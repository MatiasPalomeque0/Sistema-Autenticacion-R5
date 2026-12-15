/**
 * Archivo: Frontend/src/pages/RestablecerContrasenaPage.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo RestablecerContrasenaPage: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { Link, useSearchParams } from 'react-router-dom';
import { RestablecerContrasena } from '../componentes/CuentaForms';
export function RestablecerContrasenaPage() { const [params] = useSearchParams(); const token = params.get('token') ?? ''; return <main className="auth-layout"><section className="auth-card"><h1>Restablecer contraseña</h1>{token ? <RestablecerContrasena token={token} /> : <p className="form-error">Falta el token de recuperación.</p>}<Link className="back-link" to="/router/login">Ir al inicio de sesión</Link></section></main>; }

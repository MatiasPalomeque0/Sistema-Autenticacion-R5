/**
 * Archivo: Frontend/src/pages/VerificacionCuentaPage.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo VerificacionCuentaPage: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { Link, useSearchParams } from 'react-router-dom';
import { VerificarCorreo } from '../componentes/CuentaForms';
export function VerificacionCuentaPage() { const [params] = useSearchParams(); const token = params.get('token') ?? ''; return <main className="auth-layout"><section className="auth-card"><h1>Verificar correo</h1>{token ? <VerificarCorreo token={token} /> : <p className="form-error">Falta el token de verificación.</p>}<Link className="back-link" to="/router/login">Ir al inicio de sesión</Link></section></main>; }

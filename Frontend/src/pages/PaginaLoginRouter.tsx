/**
 * Archivo: Frontend/src/pages/PaginaLoginRouter.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo RouterLoginPage: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { Link, useNavigate } from 'react-router-dom';
import { LoginForm } from '../componentes/FormulariosAutenticacion';
import { SocialLoginButtons } from '../componentes/BotonesLoginSocial';
import { useAuth } from '../hooks/useAutenticacion';
import { SolicitarRecuperacion } from '../componentes/CuentaForms';
import { useState } from 'react';

export function RouterLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [recovery, setRecovery] = useState(false);
  return <main className="auth-layout"><section className="auth-card"><p className="eyebrow">React Router · Acceso</p><h1>{recovery ? 'Recuperar contraseña' : 'Iniciar sesión'}</h1>{recovery ? <><SolicitarRecuperacion /><button className="text-button" type="button" onClick={() => setRecovery(false)}>Volver al inicio de sesión</button></> : <><p className="page-copy">Ingresá para consultar tu información almacenada en MySQL.</p><LoginForm onSubmit={async (email, password) => { await login(email, password); navigate('/router/dashboard'); }} onSwitchToRegister={() => navigate('/router/register')} onForgotPassword={() => setRecovery(true)} /><SocialLoginButtons returnTo="/router/dashboard" /></>}<Link className="back-link" to="/">← Volver a elegir sistema</Link></section></main>;
}

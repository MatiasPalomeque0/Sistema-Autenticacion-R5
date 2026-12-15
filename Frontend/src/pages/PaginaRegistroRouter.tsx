/**
 * Archivo: Frontend/src/pages/PaginaRegistroRouter.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo RouterRegisterPage: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { Link, useNavigate } from 'react-router-dom';
import { RegisterForm } from '../componentes/FormulariosAutenticacion';
import { useAuth } from '../hooks/useAutenticacion';
import { SocialLoginButtons } from '../componentes/BotonesLoginSocial';

export function RouterRegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  return <main className="auth-layout"><section className="auth-card"><p className="eyebrow">React Router · Registro</p><h1>Crear usuario</h1><p className="page-copy">Los datos se validan en la API y la contraseña se guarda hasheada.</p><RegisterForm onSubmit={async (name, email, password) => { await register(name, email, password); navigate('/router/dashboard'); }} onSwitchToLogin={() => navigate('/router/login')} /><SocialLoginButtons returnTo="/router/dashboard" /><Link className="back-link" to="/">← Volver a elegir sistema</Link></section></main>;
}

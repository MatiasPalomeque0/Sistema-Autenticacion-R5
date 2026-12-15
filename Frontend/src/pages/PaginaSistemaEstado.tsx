/**
 * Archivo: Frontend/src/pages/PaginaSistemaEstado.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo StateSystemPage: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LoginForm, RegisterForm } from '../componentes/FormulariosAutenticacion';
import { SocialLoginButtons } from '../componentes/BotonesLoginSocial';
import { UserDashboard } from '../componentes/PanelUsuario';
import { useAuth } from '../hooks/useAutenticacion';
import { SolicitarRecuperacion } from '../componentes/CuentaForms';

type StateView = 'login' | 'register' | 'recovery' | 'panel';

export function StateSystemPage() {
  const { user, isLoading, login, register, logout } = useAuth();
  const [view, setView] = useState<StateView>('login');

  if (isLoading) return <div className="loading-state" role="status" aria-live="polite">Validando sesión...</div>;

  const currentView = user ? 'panel' : view === 'panel' ? 'login' : view;

  if (currentView === 'panel') {
    return user ? <UserDashboard onLogout={async () => { await logout(); setView('login'); }} /> : null;
  }

  return (
    <main className="auth-layout">
      <section className="auth-card">
        <p className="eyebrow">useState · Sistema B</p>
        <h1>{view === 'login' ? 'Iniciar sesión' : view === 'recovery' ? 'Recuperar contraseña' : 'Crear usuario'}</h1>
        <p className="page-copy">La vista interna se controla mediante el estado `view`, sin cambiar la URL.</p>
        {view === 'login' ? (
          <LoginForm onSubmit={async (email, password) => { await login(email, password); setView('panel'); }} onSwitchToRegister={() => setView('register')} onForgotPassword={() => setView('recovery')} />
        ) : view === 'recovery' ? (
          <><SolicitarRecuperacion /><button className="text-button" type="button" onClick={() => setView('login')}>Volver al inicio de sesión</button></>
        ) : (
          <RegisterForm onSubmit={async (name, email, password) => { await register(name, email, password); setView('panel'); }} onSwitchToLogin={() => setView('login')} />
        )}
        {(view === 'login' || view === 'register') && <SocialLoginButtons returnTo="/state" />}
        <div className="auth-navigation">
          <button className="text-button" type="button" onClick={() => setView(view === 'login' ? 'register' : 'login')}>
            {view === 'login' ? 'Cambiar a registro' : 'Volver al inicio de sesión'}
          </button>
          <Link className="back-link" to="/">← Volver a elegir sistema</Link>
        </div>
      </section>
    </main>
  );
}

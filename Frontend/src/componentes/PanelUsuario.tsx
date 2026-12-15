/**
 * Archivo: Frontend/src/componentes/PanelUsuario.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo UserDashboard: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAutenticacion';
import { CambiarContrasena, CambiarCorreo } from './CuentaForms';

const authMethodLabels = {
  password: 'Email y contraseña',
  google: 'Google',
  facebook: 'Facebook',
  github: 'GitHub',
  discord: 'Discord',
} as const;

export function UserDashboard({ onLogout }: { onLogout: () => void | Promise<void> }) {
  const { user, refreshSession } = useAuth();
  const [logoutError, setLogoutError] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      void refreshSession();
    }, 60_000);

    return () => window.clearInterval(intervalId);
  }, [refreshSession]);

  if (!user) return null;

  const createdAt = new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(user.createdAt));

  const handleLogout = async () => {
    setLogoutError('');
    setIsLoggingOut(true);
    try {
      await onLogout();
    } catch (error: unknown) {
      setLogoutError(error instanceof Error ? error.message : 'No se pudo cerrar la sesión. Verificá la conexión e intentá nuevamente.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <section className="dashboard-panel">
      <div className="dashboard-header">
        <div>
          <p className="eyebrow">Panel privado</p>
          {user.avatarUrl && <img className="user-avatar" src={user.avatarUrl} alt="" />}
          <h1>Hola, {user.name}</h1>
          <p>Esta información fue obtenida desde la API.</p>
        </div>
        <button className="secondary-button" type="button" onClick={() => void handleLogout()} disabled={isLoggingOut}>
          {isLoggingOut ? 'Cerrando sesión...' : 'Cerrar sesión'}
        </button>
      </div>
      {logoutError && <p className="form-error" role="alert">{logoutError}</p>}
      <div className="stats-grid">
        <div className="stat-card"><strong>{user.name}</strong><span>Nombre</span></div>
        <div className="stat-card"><strong>{user.email ?? 'No informado'}</strong><span>Correo electrónico</span></div>
        <div className="stat-card"><strong>{authMethodLabels[user.authMethod]}</strong><span>Método de ingreso</span></div>
        <div className="stat-card"><strong>{createdAt}</strong><span>Fecha de registro</span></div>
        <div className="stat-card"><strong>{user.role === 'administrador' ? 'Administrador' : 'Usuario'}</strong><span>Rol</span></div>
      </div>
      {user.role === 'administrador' && (
        <a className="secondary-button dashboard-admin-link" href="/router/panel">Administración de usuarios</a>
      )}
      <details className="account-security"><summary>Seguridad de la cuenta</summary><CambiarCorreo /><CambiarContrasena /></details>
    </section>
  );
}

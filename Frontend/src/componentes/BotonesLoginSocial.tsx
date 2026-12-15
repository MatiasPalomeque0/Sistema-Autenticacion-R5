/**
 * Archivo: Frontend/src/componentes/BotonesLoginSocial.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo SocialLoginButtons: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import type { AuthMethod } from '../types/usuario';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4001/api';

const providers: Array<{ id: Exclude<AuthMethod, 'password'>; label: string; mark: string }> = [
  { id: 'google', label: 'Continuar con Google', mark: 'G' },
  { id: 'facebook', label: 'Continuar con Facebook', mark: 'f' },
  { id: 'github', label: 'Continuar con GitHub', mark: 'GH' },
  { id: 'discord', label: 'Continuar con Discord', mark: 'D' },
];

export function SocialLoginButtons({ returnTo }: { returnTo: '/router/dashboard' | '/state' }) {
  const startOAuth = (provider: Exclude<AuthMethod, 'password'>) => {
    const url = new URL(`${API_URL}/auth/oauth/${provider}`);
    url.searchParams.set('returnTo', returnTo);
    window.location.assign(url.toString());
  };

  return (
    <section className="social-login" aria-label="Ingreso con proveedores externos">
      <div className="auth-divider"><span>o continuar con</span></div>
      <div className="social-grid">
        {providers.map((provider) => (
          <button
            className={`social-button social-${provider.id}`}
            type="button"
            key={provider.id}
            onClick={() => startOAuth(provider.id)}
          >
            <span className="social-mark" aria-hidden="true">{provider.mark}</span>
            {provider.label}
          </button>
        ))}
      </div>
      <p className="social-help">La primera vez se crea tu usuario interno y queda vinculada la cuenta externa.</p>
    </section>
  );
}

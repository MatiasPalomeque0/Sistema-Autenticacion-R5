/**
 * Archivo: Frontend/src/componentes/AvisoSesion.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo SessionNotice: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { useAuth } from '../hooks/useAutenticacion';

export function SessionNotice() {
  const { sessionError, retrySession, isLoading } = useAuth();

  if (!sessionError) return null;

  return (
    <div className="session-notice" role="alert">
      <span>{sessionError}</span>
      <button type="button" className="secondary-button" onClick={() => void retrySession()} disabled={isLoading}>
        {isLoading ? 'Reintentando...' : 'Reintentar'}
      </button>
    </div>
  );
}

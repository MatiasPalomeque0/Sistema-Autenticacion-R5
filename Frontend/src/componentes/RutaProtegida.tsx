/**
 * Archivo: Frontend/src/componentes/RutaProtegida.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo ProtectedRoute: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAutenticacion';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="loading-state" role="status" aria-live="polite">Validando sesión...</div>;
  return user ? children : <Navigate to="/router/login" replace />;
}

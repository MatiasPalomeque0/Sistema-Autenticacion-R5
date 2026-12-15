/**
 * Archivo: Frontend/src/context/AuthContext.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo AuthContext: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { ApiError, getCurrentUser, loginUser, logoutUser, registerUser } from '../api/api';
import type { User } from '../types/usuario';
import { AuthContext } from './auth-context';

function getSessionError(error: unknown): string | null {
  if (error instanceof ApiError && (error.status === 0 || error.status >= 500)) return error.message;
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const refreshSession = useCallback(async () => {
    try {
      const { user: currentUser } = await getCurrentUser();
      setUser(currentUser);
      setSessionError(null);
    } catch (error: unknown) {
      const connectionError = getSessionError(error);
      if (connectionError) {
        setSessionError(connectionError);
        return;
      }
      setUser(null);
      setSessionError(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // La validación inicial es un efecto necesario: sincroniza React con la sesión del servidor.
    // oxlint-disable-next-line react/set-state-in-effect
    void refreshSession();
  }, [refreshSession]);

  const retrySession = async () => {
    setIsLoading(true);
    await refreshSession();
  };

  const login = async (email: string, password: string) => {
    const response = await loginUser({ email, password });
    setSessionError(null);
    setUser(response.user);
  };

  const register = async (name: string, email: string, password: string) => {
    const response = await registerUser({ name, email, password });
    setSessionError(null);
    setUser(response.user);
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
    setSessionError(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, sessionError, login, register, logout, retrySession, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
}

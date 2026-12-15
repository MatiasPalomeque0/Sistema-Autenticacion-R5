/**
 * Archivo: Frontend/src/pages/PaginaPanelRouter.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo RouterDashboardPage: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { useNavigate } from 'react-router-dom';
import { UserDashboard } from '../componentes/PanelUsuario';
import { useAuth } from '../hooks/useAutenticacion';
import { AdminUserPanel } from '../componentes/PanelAdministracionUsuarios';

export function RouterDashboardPage() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  return <><UserDashboard onLogout={async () => { await logout(); navigate('/router/login'); }} />
    {user?.role === 'administrador' && <AdminUserPanel />}</>;
}

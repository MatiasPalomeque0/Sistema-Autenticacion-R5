/**
 * Archivo: Frontend/src/componentes/PanelAdministracionUsuarios.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo AdminUserPanel: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { useEffect, useState } from 'react';
import { changeManagedRole, changeManagedStatus, listManagedUsers, type ManagedUser } from '../api/api';

/** Panel administrativo: todas las operaciones se vuelven a validar en el backend. */
export function AdminUserPanel() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [message, setMessage] = useState('Cargando usuarios…');
  const refresh = async () => {
    try { const result = await listManagedUsers(); setUsers(result.users); setMessage(''); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'No se pudo cargar el listado.'); }
  };
  // La carga inicial sincroniza el estado con la API externa.
  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => { void refresh(); }, []);
  const updateRole = async (user: ManagedUser) => {
    await changeManagedRole(user.id, user.role === 'administrador' ? 'usuario' : 'administrador');
    await refresh();
  };
  const updateStatus = async (user: ManagedUser) => {
    await changeManagedStatus(user.id, !user.isActive);
    await refresh();
  };
  return <section className="dashboard-panel" aria-labelledby="admin-title">
    <p className="eyebrow">Administración</p><h1 id="admin-title">Usuarios</h1>
    {message && <p role="status">{message}</p>}
    <div className="admin-user-list">{users.map((user) => <article className="stat-card" key={user.id}>
      <strong>{user.name}</strong><span>{user.email ?? 'Sin correo'} · {user.role} · {user.isActive ? 'Activo' : 'Inactivo'}</span>
      <div><button type="button" className="secondary-button" onClick={() => void updateRole(user)}>Cambiar rol</button>
        <button type="button" className="secondary-button" onClick={() => void updateStatus(user)}>{user.isActive ? 'Desactivar' : 'Activar'}</button></div>
    </article>)}</div>
  </section>;
}

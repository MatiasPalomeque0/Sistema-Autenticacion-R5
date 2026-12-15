/**
 * Archivo: Frontend/src/componentes/IconoProveedor.tsx
 * Propósito: centraliza los iconos visuales de los proveedores OAuth.
 * Responsabilidad: exponer un icono Bootstrap Icons decorativo y reutilizable.
 */
import type { AuthMethod } from '../types/usuario';

type ProveedorOAuth = Exclude<AuthMethod, 'password'>;

const clasesIcono: Record<ProveedorOAuth, string> = {
  google: 'bi-google', facebook: 'bi-facebook', github: 'bi-github', discord: 'bi-discord',
};

export function IconoProveedor({ proveedor }: { proveedor: ProveedorOAuth }) {
  return <i className={`icono-proveedor bi ${clasesIcono[proveedor]}`} aria-hidden="true" />;
}

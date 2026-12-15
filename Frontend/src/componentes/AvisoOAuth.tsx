/**
 * Archivo: Frontend/src/componentes/AvisoOAuth.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo OAuthNotice: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

const messages: Record<string, string> = {
  cancelled: 'Cancelaste el ingreso. Podés intentarlo nuevamente cuando quieras.',
  database: 'No pudimos guardar tu usuario porque la base de datos no está disponible.',
  email_exists: 'Ya existe una cuenta con este correo. Iniciá sesión con tu método habitual para vincular este proveedor.',
  not_configured: 'Este proveedor todavía no está configurado en el servidor.',
  provider: 'El proveedor rechazó el ingreso. Revisá la configuración e intentá nuevamente.',
  rate_limited: 'Se alcanzó el límite temporal de intentos de autenticación externa.',
  server: 'No pudimos completar el ingreso social. Intentá nuevamente.',
  state_mismatch: 'No pudimos validar la solicitud de ingreso. Iniciá el proceso nuevamente.',
};

export function OAuthNotice() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const status = searchParams.get('oauth');
  const reason = searchParams.get('reason') ?? 'server';
  const retryAfter = Number(searchParams.get('retryAfter') ?? 0);

  useEffect(() => {
    if (status !== 'success') return;
    navigate(location.pathname, { replace: true });
  }, [location.pathname, navigate, status]);

  if (status !== 'error') return null;

  const dismiss = () => navigate(location.pathname, { replace: true });

  return (
    <div className="oauth-notice" role="alert">
      <span>{messages[reason] ?? messages.server}{reason === 'rate_limited' && retryAfter > 0 ? ` Podés volver a intentarlo en aproximadamente ${retryAfter} segundos.` : ''}</span>
      <button className="notice-close" type="button" onClick={dismiss} aria-label="Cerrar mensaje">×</button>
    </div>
  );
}

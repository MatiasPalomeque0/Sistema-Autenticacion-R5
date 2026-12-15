/**
 * Archivo: Frontend/src/pages/PaginaInicio.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo LandingPage: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';

const LAST_SYSTEM_KEY = 'sistema-usuarios-r5-last-system';

export function LandingPage() {
  const [lastSystem, setLastSystem] = useState(() => localStorage.getItem(LAST_SYSTEM_KEY));
  const rememberSystem = (system: string) => {
    localStorage.setItem(LAST_SYSTEM_KEY, system);
    setLastSystem(system);
  };

  return (
    <main className="landing-page">
      <p className="eyebrow">Trabajo práctico · R5</p>
      <h1>Sistema de usuarios</h1>
      <p className="lead">Dos formas de resolver la navegación en React conectadas a una API y una base de datos MySQL.</p>
      {lastSystem && <p className="last-choice">Última opción elegida: <strong>{lastSystem}</strong></p>}
      <div className="system-grid">
        <Link className="system-card" to="/router/login" onClick={() => rememberSystem('React Router')}><span className="system-number">01</span><h2>Versión con React Router</h2><p>Cada pantalla tiene una ruta real y las rutas protegidas requieren una sesión válida.</p><strong>Ingresar →</strong></Link>
        <Link className="system-card" to="/state" onClick={() => rememberSystem('useState')}><span className="system-number">02</span><h2>Versión con useState</h2><p>La navegación interna se controla con un estado de React dentro de una única página.</p><strong>Ingresar →</strong></Link>
      </div>
    </main>
  );
}

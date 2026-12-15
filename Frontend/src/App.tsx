/**
 * Archivo: Frontend/src/App.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo App: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { FloatingActions } from './componentes/AccionesFlotantes';
import { OAuthNotice } from './componentes/AvisoOAuth';
import { ProtectedRoute } from './componentes/RutaProtegida';
import { SessionNotice } from './componentes/AvisoSesion';
import { AuthProvider } from './context/AuthContext';
import { LandingPage } from './pages/PaginaInicio';
import { RouterDashboardPage } from './pages/PaginaPanelRouter';
import { RouterLoginPage } from './pages/PaginaLoginRouter';
import { RouterRegisterPage } from './pages/PaginaRegistroRouter';
import { StateSystemPage } from './pages/PaginaSistemaEstado';
import { VerificacionCuentaPage } from './pages/VerificacionCuentaPage';
import { RestablecerContrasenaPage } from './pages/RestablecerContrasenaPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SessionNotice />
        <OAuthNotice />
        <FloatingActions />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/router/login" element={<RouterLoginPage />} />
          <Route path="/router/register" element={<RouterRegisterPage />} />
          <Route path="/router/registro" element={<RouterRegisterPage />} />
          <Route path="/router/verificar-correo" element={<VerificacionCuentaPage />} />
          <Route path="/router/restablecer-contrasena" element={<RestablecerContrasenaPage />} />
          <Route path="/router/dashboard" element={<ProtectedRoute><RouterDashboardPage /></ProtectedRoute>} />
          <Route path="/router/panel" element={<ProtectedRoute><RouterDashboardPage /></ProtectedRoute>} />
          <Route path="/state" element={<StateSystemPage />} />
          <Route path="*" element={<LandingPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

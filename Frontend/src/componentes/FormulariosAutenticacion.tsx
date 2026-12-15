/**
 * Archivo: Frontend/src/componentes/FormulariosAutenticacion.tsx
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo AuthForms: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useForm } from '../hooks/useFormulario';

interface LoginFormProps {
  onSubmit: (email: string, password: string) => Promise<void>;
  onSwitchToRegister: () => void;
  onForgotPassword?: () => void;
}

interface RegisterFormProps {
  onSubmit: (name: string, email: string, password: string) => Promise<void>;
  onSwitchToLogin: () => void;
}

interface LoginFields {
  email: string;
  password: string;
}

interface RegisterFields extends LoginFields {
  name: string;
  confirmPassword: string;
}

type FieldErrors = Partial<Record<'name' | 'email' | 'password' | 'confirmPassword', string>>;

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? <p id={id} className="field-error" role="alert">{message}</p> : null;
}

export function LoginForm({ onSubmit, onSwitchToRegister, onForgotPassword }: LoginFormProps) {
  const { values, handleChange } = useForm<LoginFields>({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChangeAndClearError = (event: ChangeEvent<HTMLInputElement>) => {
    handleChange(event);
    setFieldErrors((current) => ({ ...current, [event.target.name]: undefined }));
    setSubmitError('');
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = values.email.trim().toLowerCase();
    const nextErrors: FieldErrors = {};

    if (!isValidEmail(email)) nextErrors.email = 'Ingresá un email válido.';
    if (!values.password) nextErrors.password = 'Ingresá tu contraseña.';
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitError('');
    setIsSubmitting(true);
    try {
      await onSubmit(email, values.password);
    } catch (submissionError) {
      setSubmitError(submissionError instanceof Error ? submissionError.message : 'No se pudo iniciar sesión.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleFormSubmit} noValidate>
      <label htmlFor="login-email">Email</label>
      <input id="login-email" name="email" type="email" autoComplete="email" maxLength={160} value={values.email} onChange={handleChangeAndClearError} required aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'login-email-error' : undefined} />
      <FieldError id="login-email-error" message={fieldErrors.email} />
      <label htmlFor="login-password">Contraseña</label>
      <div className="password-field">
        <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={values.password} onChange={handleChangeAndClearError} required aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? 'login-password-error' : undefined} />
        <button className="password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{showPassword ? 'Ocultar' : 'Mostrar'}</button>
      </div>
      <FieldError id="login-password-error" message={fieldErrors.password} />
      {submitError && <p className="form-error" role="alert">{submitError}</p>}
      <button className="primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Ingresando...' : 'Iniciar sesión'}</button>
      {onForgotPassword && <button className="text-button" type="button" onClick={onForgotPassword} disabled={isSubmitting}>¿Olvidaste tu contraseña?</button>}
      <button className="text-button" type="button" onClick={onSwitchToRegister} disabled={isSubmitting}>Crear una cuenta</button>
    </form>
  );
}

export function RegisterForm({ onSubmit, onSwitchToLogin }: RegisterFormProps) {
  const { values, handleChange } = useForm<RegisterFields>({ name: '', email: '', password: '', confirmPassword: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChangeAndClearError = (event: ChangeEvent<HTMLInputElement>) => {
    handleChange(event);
    setFieldErrors((current) => ({ ...current, [event.target.name]: undefined }));
    setSubmitError('');
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = values.name.trim();
    const email = values.email.trim().toLowerCase();
    const nextErrors: FieldErrors = {};

    if (!name) nextErrors.name = 'El nombre es obligatorio.';
    if (name.length > 100) nextErrors.name = 'El nombre no puede superar los 100 caracteres.';
    if (!isValidEmail(email)) nextErrors.email = 'Ingresá un email válido.';
    if (email.length > 160) nextErrors.email = 'El email no puede superar los 160 caracteres.';
    if (values.password.length < 8) nextErrors.password = 'Usá al menos 8 caracteres.';
    if (values.password !== values.confirmPassword) nextErrors.confirmPassword = 'Las contraseñas no coinciden.';
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitError('');
    setIsSubmitting(true);
    try {
      await onSubmit(name, email, values.password);
    } catch (submissionError) {
      setSubmitError(submissionError instanceof Error ? submissionError.message : 'No se pudo registrar el usuario.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleFormSubmit} noValidate>
      <label htmlFor="register-name">Nombre completo</label>
      <input id="register-name" name="name" type="text" autoComplete="name" maxLength={100} value={values.name} onChange={handleChangeAndClearError} required aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? 'register-name-error' : undefined} />
      <FieldError id="register-name-error" message={fieldErrors.name} />
      <label htmlFor="register-email">Email</label>
      <input id="register-email" name="email" type="email" autoComplete="email" maxLength={160} value={values.email} onChange={handleChangeAndClearError} required aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'register-email-error' : undefined} />
      <FieldError id="register-email-error" message={fieldErrors.email} />
      <label htmlFor="register-password">Contraseña</label>
      <div className="password-field">
        <input id="register-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={values.password} onChange={handleChangeAndClearError} required minLength={8} aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? 'register-password-error' : undefined} />
        <button className="password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{showPassword ? 'Ocultar' : 'Mostrar'}</button>
      </div>
      <FieldError id="register-password-error" message={fieldErrors.password} />
      <label htmlFor="register-confirm-password">Confirmar contraseña</label>
      <div className="password-field">
        <input id="register-confirm-password" name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" value={values.confirmPassword} onChange={handleChangeAndClearError} required minLength={8} aria-invalid={Boolean(fieldErrors.confirmPassword)} aria-describedby={fieldErrors.confirmPassword ? 'register-confirm-password-error' : undefined} />
        <button className="password-toggle" type="button" onClick={() => setShowConfirmPassword((visible) => !visible)} aria-label={showConfirmPassword ? 'Ocultar confirmación' : 'Mostrar confirmación'}>{showConfirmPassword ? 'Ocultar' : 'Mostrar'}</button>
      </div>
      <FieldError id="register-confirm-password-error" message={fieldErrors.confirmPassword} />
      <p className="field-help">Usá al menos 8 caracteres.</p>
      {submitError && <p className="form-error" role="alert">{submitError}</p>}
      <button className="primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Registrando...' : 'Registrarme'}</button>
      <button className="text-button" type="button" onClick={onSwitchToLogin} disabled={isSubmitting}>Ya tengo una cuenta</button>
    </form>
  );
}

/**
 * Archivo: Frontend/src/hooks/useFormulario.ts
 * Proyecto: R5 Sistema de usuarios.
 * Propósito: Módulo useForm: implementa la responsabilidad definida por su ubicación y expone la lógica que utiliza el proyecto R5.
 * Responsabilidad: concentra únicamente la lógica correspondiente a este módulo.
 * Relación: se integra mediante importaciones explícitas con los módulos vecinos.
 */

import { useState } from 'react';
import type { ChangeEvent } from 'react';

export function useForm<T extends object>(initialValues: T) {
  const [values, setValues] = useState<T>(initialValues);

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setValues((currentValues) => ({ ...currentValues, [name]: value } as T));
  };

  const reset = () => setValues(initialValues);

  return { values, handleChange, reset };
}

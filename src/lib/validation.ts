"use client";

import { useCallback, useState } from "react";

/**
 * Validadores compartidos de formularios.
 * Cada validador recibe el valor (string) y devuelve el mensaje
 * de error o `null` cuando el valor es válido.
 */

export type Validator = (value: string) => string | null;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const PRICE_RE = /^\d+(\.\d{1,2})?$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Campo obligatorio (no vacío tras recortar espacios). */
export function required(message = "Este campo es requerido."): Validator {
  return (value) => (value.trim() ? null : message);
}

/** Selección obligatoria (valor no vacío, sin recortar). */
export function requiredSelect(message = "Debes seleccionar una opción."): Validator {
  return (value) => (value ? null : message);
}

/** Correo con formato válido. */
export function isEmail(message = "Correo inválido."): Validator {
  return (value) => (EMAIL_RE.test(value.trim()) ? null : message);
}

/** Fecha `AAAA-MM-DD` que existe en el calendario. */
export function isDateString(message = "Fecha inválida (AAAA-MM-DD)."): Validator {
  return (value) => {
    const trimmed = value.trim();
    if (!DATE_RE.test(trimmed)) return message;
    const [year, month, day] = trimmed.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
      ? null
      : message;
  };
}

/** Fecha `AAAA-MM-DD` no futura (permite vacío salvo `allowEmpty: false`). */
export function isPastOrTodayDate(
  options: {
    message?: string;
    invalidMessage?: string;
    allowEmpty?: boolean;
  } = {},
): Validator {
  const {
    message = "La fecha no puede ser futura.",
    invalidMessage = "Fecha inválida (AAAA-MM-DD).",
    allowEmpty = true,
  } = options;
  const base = isDateString(invalidMessage);
  return (value) => {
    if (value.trim() === "") return allowEmpty ? null : "La fecha es requerida.";
    const invalid = base(value);
    if (invalid) return invalid;
    const [year, month, day] = value.trim().split("-").map(Number);
    const date = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date.getTime() <= today.getTime() ? null : message;
  };
}

/** Hora `HH:MM` (permite segundos `HH:MM:SS`). */
export function isTimeString(message = "Hora inválida (HH:MM)."): Validator {
  return (value) => (TIME_RE.test(value.trim()) ? null : message);
}

/** Entero positivo (>= `min`, por defecto 1). */
export function isPositiveInt(
  message = "Debe ser 1 o más.",
  min = 1,
): Validator {
  return (value) => {
    const n = Number(value);
    return Number.isInteger(n) && n >= min ? null : message;
  };
}

/** Precio positivo con máx. 2 decimales (permite vacío si `allowEmpty`). */
export function isPrice(
  message = "Precio inválido (número positivo, máx. 2 decimales).",
  allowEmpty = false,
): Validator {
  return (value) => {
    const trimmed = value.trim();
    if (trimmed === "") return allowEmpty ? null : "El precio es requerido.";
    return PRICE_RE.test(trimmed) && Number(trimmed) > 0 ? null : message;
  };
}

/** Slug: minúsculas, números y guiones. */
export function isSlug(
  message = "Solo minúsculas, números y guiones (p. ej. mi-slug).",
): Validator {
  return (value) => (SLUG_RE.test(value.trim()) ? null : message);
}

/** Longitud mínima (sin recortar: útil para contraseñas). */
export function minLength(
  min: number,
  message = `Mínimo ${min} caracteres.`,
): Validator {
  return (value) => (value.length >= min ? null : message);
}

/** Longitud máxima (tras recortar). */
export function maxLength(
  max: number,
  message = `Máximo ${max} caracteres.`,
): Validator {
  return (value) => (value.trim().length <= max ? null : message);
}

/**
 * Ejecuta los validadores en orden y devuelve el primer error.
 * `optional` omite la cadena cuando el valor está vacío.
 */
export function runValidators(
  value: string,
  validators: Validator[],
  optional = false,
): string | null {
  if (optional && value.trim() === "") return null;
  for (const validate of validators) {
    const error = validate(value);
    if (error) return error;
  }
  return null;
}

/** `true` cuando el mapa de errores tiene al menos un mensaje. */
export function hasErrors(
  errors: Record<string, string | undefined>,
): boolean {
  return Object.values(errors).some((error) => error !== undefined);
}

/**
 * Estado de errores por campo con limpieza individual.
 * Patrón de uso: validar todo al enviar y limpiar el error
 * del campo en cuanto el usuario lo edita.
 *
 * ```tsx
 * const { errors, setErrors, clearError } = useFieldErrors<FieldErrors>();
 * onChange={(event) => {
 *   setTitle(event.target.value);
 *   clearError("title");
 * }}
 * ```
 */
export function useFieldErrors<T extends Record<string, string | undefined>>() {
  const [errors, setErrors] = useState<T>({} as T);

  const clearError = useCallback((name: keyof T & string) => {
    setErrors((prev) => {
      if (prev[name] === undefined) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  return { errors, setErrors, clearError };
}

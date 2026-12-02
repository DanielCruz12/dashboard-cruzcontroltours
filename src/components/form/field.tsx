import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

type FieldProps = {
  /** Etiqueta del campo. */
  label?: ReactNode;
  /** Debe coincidir con el `id` del control. */
  htmlFor?: string;
  /** Muestra el asterisco de obligatorio. */
  required?: boolean;
  /** Texto de ayuda (se oculta cuando hay error). */
  hint?: ReactNode;
  /** Mensaje de error; activa el estilo de inválido. */
  error?: string | null;
  children: ReactNode;
  className?: string;
};

/**
 * Envoltorio de campo: etiqueta + control + ayuda/error.
 * El error usa `role="alert"` para anunciarse y se enlaza
 * al control vía `${htmlFor}-error`.
 */
export function Field({
  label,
  htmlFor,
  required,
  hint,
  error,
  children,
  className,
}: FieldProps) {
  const errorId = htmlFor ? `${htmlFor}-error` : undefined;
  return (
    <div className={cn("space-y-1.5", className)}>
      {label ? (
        <Label htmlFor={htmlFor}>
          {label}{" "}
          {required ? (
            <span aria-hidden="true" className="text-destructive">
              *
            </span>
          ) : null}
        </Label>
      ) : null}
      {children}
      {error ? (
        <p id={errorId} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

/**
 * Estilo minimalista compartido de los controles:
 * relleno suave, borde sutil y anillo de foco tenue.
 */
export function fieldControlClasses(
  invalid?: string | boolean | null,
): string {
  return cn(
    "rounded-lg border bg-muted/40 text-sm transition-colors",
    "placeholder:text-muted-foreground/60 hover:bg-muted/60",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25",
    invalid
      ? "border-destructive/60 bg-destructive/[0.04] focus-visible:border-destructive/70 focus-visible:ring-destructive/20"
      : "border-input focus-visible:border-ring/60",
  );
}

/** Props de accesibilidad para enlazar un control con su error. */
export function fieldAria(id: string, error?: string | null) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  } as const;
}

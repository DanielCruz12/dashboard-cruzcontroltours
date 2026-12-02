"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Field, fieldAria, fieldControlClasses } from "./field";

type TextInputProps = Omit<React.ComponentProps<"input">, "id"> & {
  label?: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  error?: string | null;
  id?: string;
  /** Contenido al final del input (p. ej. botón mostrar contraseña). */
  endAdornment?: ReactNode;
};

/** Input de texto minimalista con etiqueta y error integrados. */
export function TextInput({
  label,
  required,
  hint,
  error,
  id: idProp,
  className,
  type = "text",
  endAdornment,
  ...props
}: TextInputProps) {
  const fallbackId = useId();
  const id = idProp ?? fallbackId;
  return (
    <Field
      label={label}
      htmlFor={id}
      required={required}
      hint={hint}
      error={error}
    >
      <div className="relative">
        <Input
          type={type}
          className={cn(
            "h-9 px-3 shadow-none",
            endAdornment ? "pr-10" : null,
            fieldControlClasses(error),
            className,
          )}
          {...fieldAria(id, error)}
          {...props}
        />
        {endAdornment ? (
          <span className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center text-muted-foreground">
            {endAdornment}
          </span>
        ) : null}
      </div>
    </Field>
  );
}

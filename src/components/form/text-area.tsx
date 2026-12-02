"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { Field, fieldAria, fieldControlClasses } from "./field";

type FormTextareaProps = Omit<React.ComponentProps<"textarea">, "id"> & {
  label?: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  error?: string | null;
  id?: string;
};

/** Área de texto minimalista con etiqueta y error integrados. */
export function FormTextarea({
  label,
  required,
  hint,
  error,
  id: idProp,
  className,
  rows = 3,
  ...props
}: FormTextareaProps) {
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
      <Textarea
        rows={rows}
        className={cn(
          "min-h-[68px] px-3 py-2 shadow-none",
          fieldControlClasses(error),
          className,
        )}
        {...fieldAria(id, error)}
        {...props}
      />
    </Field>
  );
}

"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field, fieldAria, fieldControlClasses } from "./field";

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type FormSelectProps = {
  label?: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  error?: string | null;
  id?: string;
  /** Etiqueta accesible cuando no hay `label` visible. */
  ariaLabel?: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  options: SelectOption[];
  className?: string;
};

/** Select minimalista con etiqueta y error integrados. */
export function FormSelect({
  label,
  required,
  hint,
  error,
  id: idProp,
  ariaLabel,
  value,
  onValueChange,
  placeholder,
  disabled,
  options,
  className,
}: FormSelectProps) {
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
      <Select value={value} onValueChange={onValueChange} disabled={disabled}>
        <SelectTrigger
          className={cn(
            "h-9 shadow-none",
            fieldControlClasses(error),
            className,
          )}
          aria-label={ariaLabel}
          {...fieldAria(id, error)}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

"use client";

import { useId, type ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

type SwitchFieldProps = {
  label: ReactNode;
  hint?: ReactNode;
  id?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
};

/** Fila minimalista de interruptor con etiqueta y ayuda opcional. */
export function SwitchField({
  label,
  hint,
  id: idProp,
  checked,
  onCheckedChange,
  disabled,
}: SwitchFieldProps) {
  const fallbackId = useId();
  const id = idProp ?? fallbackId;
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-input bg-muted/40 px-3 py-2.5">
      <div className="space-y-0.5">
        <Label htmlFor={id}>{label}</Label>
        {hint ? (
          <p className="text-xs text-muted-foreground">{hint}</p>
        ) : null}
      </div>
      <Switch
        id={id}
        ariaLabel={typeof label === "string" ? label : undefined}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
      />
    </div>
  );
}

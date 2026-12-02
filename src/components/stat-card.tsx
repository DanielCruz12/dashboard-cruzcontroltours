import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export type StatCardTone = "default" | "success" | "warning" | "danger";

type StatCardProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  tone?: StatCardTone;
};

const TONE_ICON: Record<StatCardTone, string> = {
  default: "bg-muted text-muted-foreground",
  success: "bg-emerald-100 text-emerald-900",
  warning: "bg-amber-100 text-amber-900",
  danger: "bg-red-100 text-red-900",
};

const TONE_VALUE: Record<StatCardTone, string> = {
  default: "",
  success: "text-emerald-700",
  warning: "text-amber-700",
  danger: "text-red-700",
};

/** Tarjeta de resumen tipo dashboard: icono + etiqueta + valor + detalle. */
export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = "default",
}: StatCardProps) {
  return (
    <Card>
      <div className="p-3 sm:p-4">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-8 sm:w-8",
              TONE_ICON[tone],
            )}
          >
            <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </span>
          <p className="truncate text-xs text-muted-foreground sm:text-sm">
            {label}
          </p>
        </div>
        <p
          className={cn(
            "mt-2 break-words text-lg font-medium tracking-tight tabular-nums sm:text-xl",
            TONE_VALUE[tone],
          )}
        >
          {value}
        </p>
        {hint ? (
          <p
            className="mt-0.5 truncate text-[11px] text-muted-foreground sm:text-xs"
            title={hint}
          >
            {hint}
          </p>
        ) : null}
      </div>
    </Card>
  );
}

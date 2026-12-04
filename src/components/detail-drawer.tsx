"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";

export type DetailRow = {
  label: string;
  value: ReactNode;
  key?: string;
};

export type DetailSection = {
  /** Título de la sección (se agrupan los datos bajo él). */
  title?: string;
  rows: DetailRow[];
};

type DetailDrawerProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: ReactNode;
  sections?: DetailSection[];
  /** Contenido extra bajo las secciones (listas, barras, botones…). */
  children?: ReactNode;
  /** Contenido extra sobre las secciones (resúmenes, portadas…). */
  lead?: ReactNode;
  /** Si se da, el botón "Editar" enlaza a esta página. */
  editHref?: string;
  editLabel?: string;
  closeLabel?: string;
};

/**
 * Panel lateral derecho para "Ver detalle" (480px, 100% en móvil),
 * montado sobre el Sheet (portal, overlay, foco, Esc y scroll-lock
 * incluidos).
 */
export function DetailDrawer({
  open,
  onClose,
  title,
  subtitle,
  sections = [],
  children,
  lead,
  editHref,
  editLabel = "Editar",
  closeLabel = "Cerrar",
}: DetailDrawerProps) {
  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 border-border bg-background p-0 sm:max-w-[480px] sm:rounded-l-[24px]"
      >
        <div className="border-b border-border p-5 pr-12">
          <SheetTitle className="truncate text-lg font-semibold text-foreground">
            {title}
          </SheetTitle>
          {subtitle ? (
            <SheetDescription className="mt-0.5 text-sm text-muted-foreground">
              {subtitle}
            </SheetDescription>
          ) : (
            <SheetDescription className="sr-only">
              Detalle del registro.
            </SheetDescription>
          )}
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
          {lead}
          {sections.map((section, i) => (
            <section
              key={section.title ?? `s${i}`}
              aria-label={section.title}
              className="rounded-2xl border border-border p-4"
            >
              {section.title ? (
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {section.title}
                </h3>
              ) : null}
              <dl className="divide-y divide-border">
                {section.rows.map((row, j) => (
                  <div
                    key={row.key ?? `${row.label}-${j}`}
                    className="grid grid-cols-3 gap-3 py-2 text-sm first:pt-0 last:pb-0"
                  >
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd className="col-span-2 break-words text-foreground">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
          {children}
        </div>

        <div className="flex gap-2 border-t border-border p-4">
          {editHref ? (
            <Button asChild className="flex-1">
              <Link href={editHref}>{editLabel}</Link>
            </Button>
          ) : null}
          <SheetClose asChild>
            <Button
              variant="outline"
              className="flex-1 border-border bg-background text-foreground hover:bg-muted"
            >
              {closeLabel}
            </Button>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}

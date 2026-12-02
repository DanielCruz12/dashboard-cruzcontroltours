"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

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

const DURATION_MS = 250;

/**
 * Panel lateral derecho para "Ver detalle" (480px, 100% en móvil).
 * Desliza desde la derecha en 250ms (sin animación con
 * prefers-reduced-motion), atrapa el foco, cierra con Esc y con
 * clic en el overlay, y devuelve el foco al disparador.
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
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const prevFocus = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const titleId = useId();

  useEffect(() => {
    setReduceMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  }, []);

  // Monta al abrir; al cerrar espera la salida antes de desmontar.
  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    setVisible(false);
    const timer = setTimeout(
      () => setMounted(false),
      reduceMotion ? 0 : DURATION_MS,
    );
    return () => clearTimeout(timer);
  }, [open, reduceMotion]);

  // Al montar: guarda el foco, entra, bloquea el scroll y enfoca.
  useEffect(() => {
    if (!mounted) return;
    prevFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => setVisible(true)),
    );
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      const target = prevFocus.current;
      if (target && document.contains(target)) target.focus();
      prevFocus.current = null;
    };
  }, [mounted]);

  // Esc cierra; Tab queda atrapado dentro del panel.
  useEffect(() => {
    if (!mounted) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const items = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null);
      if (items.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [mounted]);

  if (!mounted) return null;

  const fade = reduceMotion ? "none" : `opacity ${DURATION_MS}ms ease`;

  return (
    <div className="fixed inset-0 z-50">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-neutral-950/30"
        style={{ opacity: visible ? 1 : 0, transition: fade }}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="absolute inset-y-0 right-0 flex h-dvh w-full flex-col border-l border-neutral-200 bg-white shadow-xl outline-none sm:w-[480px] sm:rounded-l-[24px]"
        style={{
          transform: visible ? "translateX(0)" : "translateX(100%)",
          transition: reduceMotion ? "none" : `transform ${DURATION_MS}ms ease`,
        }}
      >
        <div className="flex items-start justify-between gap-3 border-b border-neutral-200 p-5">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="truncate text-lg font-semibold text-neutral-900"
            >
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 text-sm text-neutral-500">{subtitle}</p>
            ) : null}
          </div>
          <Button
            ref={closeRef}
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="shrink-0"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
          {lead}
          {sections.map((section, i) => (
            <section
              key={section.title ?? `s${i}`}
              aria-label={section.title}
              className="rounded-2xl border border-neutral-200 p-4"
            >
              {section.title ? (
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {section.title}
                </h3>
              ) : null}
              <dl className="divide-y divide-neutral-100">
                {section.rows.map((row, j) => (
                  <div
                    key={row.key ?? `${row.label}-${j}`}
                    className="grid grid-cols-3 gap-3 py-2 text-sm first:pt-0 last:pb-0"
                  >
                    <dt className="text-neutral-500">{row.label}</dt>
                    <dd className="col-span-2 break-words text-neutral-900">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
          {children}
        </div>

        <div className="flex gap-2 border-t border-neutral-200 p-4">
          {editHref ? (
            <Button asChild className="flex-1">
              <Link href={editHref}>{editLabel}</Link>
            </Button>
          ) : null}
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-100"
          >
            {closeLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

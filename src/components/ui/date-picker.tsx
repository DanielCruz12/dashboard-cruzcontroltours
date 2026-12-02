"use client";

import { useId, useState } from "react";
import {
  CalendarIcon,
  FieldTrigger,
  panelClass,
  useControllable,
  usePopover,
} from "./field";

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const SHORT = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DAYS = ["D", "L", "M", "M", "J", "V", "S"];

const pad = (n: number) => String(n).padStart(2, "0");
const toISO = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

function parse(v: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  return m ? { y: Number(m[1]), m: Number(m[2]) - 1, d: Number(m[3]) } : null;
}

function todayISO() {
  const t = new Date();
  return toISO(t.getFullYear(), t.getMonth(), t.getDate());
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={dir === "left" ? "M11 4 6 9l5 5" : "M7 4l5 5-5 5"} />
    </svg>
  );
}

type Props = {
  label?: string;
  name?: string;
  id?: string;
  /** "YYYY-MM-DD" (es lo que se envía en el formulario) */
  value?: string;
  defaultValue?: string;
  onChange?: (v: string) => void;
  /** "YYYY-MM-DD" */
  min?: string;
  max?: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
  error?: string | null;
  disabled?: boolean;
};

export default function DatePicker({
  label,
  name,
  id: idProp,
  value: valueProp,
  defaultValue = "",
  onChange,
  min,
  max,
  placeholder = "Elegir fecha",
  className = "",
  required,
  error,
  disabled,
}: Props) {
  const [value, setValue] = useControllable(valueProp, defaultValue, onChange);
  const { open, setOpen, up, rootRef, triggerRef } = usePopover(400);
  const fallbackId = useId();
  const id = idProp ?? fallbackId;
  const panelId = `${id}-panel`;

  const today = todayISO();
  const parsed = parse(value);
  const [view, setView] = useState(() => {
    const p = parsed ?? parse(today)!;
    return { y: p.y, m: p.m };
  });

  const toggle = () => {
    if (!open) {
      const p = parsed ?? parse(today)!;
      setView({ y: p.y, m: p.m });
    }
    setOpen(!open);
  };

  const shift = (delta: number) =>
    setView((v) => {
      const d = new Date(v.y, v.m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const disabledDay = (s: string) => (!!min && s < min) || (!!max && s > max);

  const pick = (s: string) => {
    setValue(s);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const offset = new Date(view.y, view.m, 1).getDay();
  const total = new Date(view.y, view.m + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ];

  return (
    <div ref={rootRef} className={`relative w-full ${className}`}>
      {name && <input type="hidden" name={name} value={value} />}

      <FieldTrigger
        id={id}
        panelId={panelId}
        label={label}
        icon={<CalendarIcon />}
        open={open}
        empty={!parsed}
        placeholder={placeholder}
        onClick={toggle}
        triggerRef={triggerRef}
        required={required}
        error={error}
        disabled={disabled}
      >
        {parsed && (
          <>
            <span className="font-semibold text-foreground">{parsed.d}</span>{" "}
            <span className="font-normal text-muted-foreground">
              {SHORT[parsed.m]} {parsed.y}
            </span>
          </>
        )}
      </FieldTrigger>

      {open && (
        <div id={panelId} role="dialog" aria-label={label ?? "Elegir fecha"} className={`${panelClass(up)} w-[320px]`}>
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label="Mes anterior"
              onClick={() => shift(-1)}
              className="grid h-10 w-10 place-items-center rounded-xl text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-[#232C8B]/40"
            >
              <Chevron dir="left" />
            </button>
            <p aria-live="polite" className="text-base font-semibold capitalize text-foreground">
              {MONTHS[view.m]} {view.y}
            </p>
            <button
              type="button"
              aria-label="Mes siguiente"
              onClick={() => shift(1)}
              className="grid h-10 w-10 place-items-center rounded-xl text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-[#232C8B]/40"
            >
              <Chevron dir="right" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {DAYS.map((d, i) => (
              <span key={i} aria-hidden className="py-1 text-xs text-muted-foreground">
                {d}
              </span>
            ))}
            {cells.map((d, i) => {
              if (d === null) return <span key={`e${i}`} />;
              const s = toISO(view.y, view.m, d);
              const isSel = s === value;
              const isToday = s === today;
              return (
                <button
                  key={s}
                  type="button"
                  disabled={disabledDay(s)}
                  aria-pressed={isSel}
                  aria-label={`${d} de ${MONTHS[view.m]} de ${view.y}`}
                  onClick={() => pick(s)}
                  className={`mx-auto grid h-10 w-10 place-items-center rounded-xl text-[15px] tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#232C8B]/40 disabled:cursor-not-allowed disabled:text-muted-foreground disabled:opacity-40 ${
                    isSel
                      ? "bg-[#232C8B] font-semibold text-white"
                      : `text-foreground hover:bg-muted ${isToday ? "ring-1 ring-border" : ""}`
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={disabledDay(today)}
              onClick={() => pick(today)}
              className="h-10 flex-1 rounded-xl bg-secondary text-sm font-medium text-secondary-foreground outline-none hover:bg-secondary/80 focus-visible:ring-2 focus-visible:ring-[#232C8B]/40 disabled:opacity-40"
            >
              Hoy
            </button>
            <button
              type="button"
              onClick={() => {
                setValue("");
                setOpen(false);
                triggerRef.current?.focus();
              }}
              className="h-10 flex-1 rounded-xl text-sm font-medium text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-[#232C8B]/40"
            >
              Limpiar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

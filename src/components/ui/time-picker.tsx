"use client";

import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import {
  ClockIcon,
  FieldTrigger,
  panelClass,
  useControllable,
  usePopover,
} from "./field";

type Period = "AM" | "PM";
type Opt = { value: number; text: string };

const pad = (n: number) => String(n).padStart(2, "0");

function parse(v: string) {
  const m = /^(\d{2}):(\d{2})/.exec(v);
  if (!m) return null;
  const h24 = Number(m[1]);
  const min = Number(m[2]);
  if (h24 > 23 || min > 59) return null;
  return { h12: h24 % 12 || 12, min, period: (h24 >= 12 ? "PM" : "AM") as Period };
}

function Wheel({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: Opt[];
  selected: number | null;
  onSelect: (v: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // Centra el valor elegido al abrir
  useEffect(() => {
    const el = ref.current;
    const sel = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (el && sel) el.scrollTop = sel.offsetTop - el.clientHeight / 2 + sel.offsetHeight / 2;
  }, []);

  // ↑ / ↓ cambian el valor y mueven el foco
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = items[i + (e.key === "ArrowDown" ? 1 : -1)];
    next?.focus();
    next?.click();
  };

  const hasSelected = options.some((o) => o.value === selected);

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      onKeyDown={onKeyDown}
      className="relative h-[216px] w-[68px] overflow-y-auto overscroll-contain py-[88px] [mask-image:linear-gradient(to_bottom,transparent,#000_25%,#000_75%,transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {options.map((o, i) => {
        const isSel = o.value === selected;
        return (
          <button
            key={o.value}
            type="button"
            tabIndex={isSel || (!hasSelected && i === 0) ? 0 : -1}
            aria-pressed={isSel}
            onClick={() => onSelect(o.value)}
            className={`h-10 w-full rounded-xl text-lg tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#232C8B]/40 ${
              isSel ? "bg-[#232C8B] font-semibold text-white" : "text-foreground hover:bg-muted"
            }`}
          >
            {o.text}
          </button>
        );
      })}
    </div>
  );
}

type Props = {
  label?: string;
  name?: string;
  id?: string;
  /** "HH:mm" en 24 h (es lo que se envía en el formulario) */
  value?: string;
  defaultValue?: string;
  onChange?: (v: string) => void;
  minuteStep?: number;
  placeholder?: string;
  className?: string;
  required?: boolean;
  error?: string | null;
  disabled?: boolean;
};

export default function TimePicker({
  label,
  name,
  id: idProp,
  value: valueProp,
  defaultValue = "",
  onChange,
  minuteStep = 5,
  placeholder = "Elegir hora",
  className = "",
  required,
  error,
  disabled,
}: Props) {
  const [value, setValue] = useControllable(valueProp, defaultValue, onChange);
  const { open, setOpen, up, rootRef, triggerRef } = usePopover(330);
  const fallbackId = useId();
  const id = idProp ?? fallbackId;
  const panelId = `${id}-panel`;

  const parsed = parse(value);
  const cur = parsed ?? { h12: 12, min: 0, period: "AM" as Period };

  const commit = (patch: Partial<typeof cur>) => {
    const n = { ...cur, ...patch };
    setValue(`${pad((n.h12 % 12) + (n.period === "PM" ? 12 : 0))}:${pad(n.min)}`);
  };

  const hours: Opt[] = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, text: pad(i + 1) }));
  const mins = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => i * minuteStep).filter((m) => m < 60);
  if (parsed && !mins.includes(parsed.min)) mins.push(parsed.min);
  mins.sort((a, b) => a - b);
  const minutes: Opt[] = mins.map((m) => ({ value: m, text: pad(m) }));

  return (
    <div ref={rootRef} className={`relative w-full ${className}`}>
      {name && <input type="hidden" name={name} value={value} />}

      <FieldTrigger
        id={id}
        panelId={panelId}
        label={label}
        icon={<ClockIcon />}
        open={open}
        empty={!parsed}
        placeholder={placeholder}
        onClick={() => setOpen(!open)}
        triggerRef={triggerRef}
        required={required}
        error={error}
        disabled={disabled}
      >
        <span className="font-semibold text-foreground">
          {pad(cur.h12)}:{pad(cur.min)}
        </span>{" "}
        <span className="font-normal text-muted-foreground">{cur.period}</span>
      </FieldTrigger>

      {open && (
        <div id={panelId} role="dialog" aria-label={label ?? "Elegir hora"} className={panelClass(up)}>
          <div className="flex gap-1">
            <Wheel label="Hora" options={hours} selected={parsed ? cur.h12 : null} onSelect={(h12) => commit({ h12 })} />
            <Wheel label="Minutos" options={minutes} selected={parsed ? cur.min : null} onSelect={(min) => commit({ min })} />
            <div role="group" aria-label="AM o PM" className="flex flex-col justify-center gap-2 pl-1">
              {(["AM", "PM"] as const).map((p) => {
                const isSel = !!parsed && cur.period === p;
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={isSel}
                    onClick={() => commit({ period: p })}
                    className={`h-10 w-14 rounded-xl text-base outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#232C8B]/40 ${
                      isSel ? "bg-[#232C8B] font-semibold text-white" : "text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              triggerRef.current?.focus();
            }}
            className="mt-3 h-10 w-full rounded-xl bg-primary text-sm font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-[#232C8B]/50"
          >
            Listo
          </button>
        </div>
      )}
    </div>
  );
}

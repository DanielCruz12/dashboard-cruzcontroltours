"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

/** Valor controlado (`value`) o no controlado (`defaultValue`). */
export function useControllable<T>(
  valueProp: T | undefined,
  defaultValue: T,
  onChange?: (v: T) => void,
) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = valueProp !== undefined;
  const value = controlled ? valueProp : inner;

  const setValue = useCallback(
    (v: T) => {
      if (!controlled) setInner(v);
      onChange?.(v);
    },
    [controlled, onChange],
  );

  return [value, setValue] as const;
}

type PopoverRefs = {
  open: boolean;
  setOpen: (open: boolean) => void;
  /** true = el panel se abre hacia arriba (no hay espacio abajo). */
  up: boolean;
  rootRef: RefObject<HTMLDivElement | null>;
  triggerRef: RefObject<HTMLButtonElement | null>;
};

/**
 * Abre/cierra el panel: clic fuera y Esc lo cierran (Esc devuelve
 * el foco al disparador). Decide si abrir hacia arriba o abajo.
 */
export function usePopover(panelHeight = 350): PopoverRefs {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setUp(spaceBelow < panelHeight && spaceAbove > spaceBelow);
    } else {
      setUp(false);
    }

    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, panelHeight]);

  return { open, setOpen, up, rootRef, triggerRef };
}

/** Panel flotante bajo (o sobre) el disparador. */
export function panelClass(up: boolean) {
  return `absolute left-0 z-50 rounded-2xl border border-border bg-popover p-3 shadow-xl ${
    up ? "bottom-[calc(100%+8px)]" : "top-[calc(100%+8px)]"
  }`;
}

type FieldTriggerProps = {
  id: string;
  panelId: string;
  label?: ReactNode;
  icon: ReactNode;
  open: boolean;
  /** true = muestra el placeholder en vez de los hijos. */
  empty: boolean;
  placeholder: string;
  onClick: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  children: ReactNode;
  required?: boolean;
  error?: string | null;
  disabled?: boolean;
  className?: string;
};

/** Etiqueta + botón que abre el panel del DatePicker/TimePicker. */
export function FieldTrigger({
  id,
  panelId,
  label,
  icon,
  open,
  empty,
  placeholder,
  onClick,
  triggerRef,
  children,
  required,
  error,
  disabled,
  className = "",
}: FieldTriggerProps) {
  const errorId = `${id}-error`;
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label ? (
        <label
          htmlFor={id}
          className="text-sm font-medium leading-none text-foreground"
        >
          {label}{" "}
          {required ? (
            <span aria-hidden="true" className="text-destructive">
              *
            </span>
          ) : null}
        </label>
      ) : null}
      <button
        id={id}
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        disabled={disabled}
        onClick={onClick}
        className={`flex h-10 w-full items-center gap-2 rounded-xl border bg-background px-3 text-left text-[15px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#232C8B]/40 disabled:cursor-not-allowed disabled:opacity-50 ${
          error
            ? "border-destructive/60"
            : "border-input hover:border-ring/40 hover:bg-muted/40"
        }`}
      >
        <span className="grid shrink-0 place-items-center text-muted-foreground">
          {icon}
        </span>
        <span className="min-w-0 flex-1 truncate">
          {empty ? (
            <span className="font-normal text-muted-foreground">{placeholder}</span>
          ) : (
            children
          )}
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className={`shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      {error ? (
        <p id={errorId} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ClockIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="9" cy="9" r="6.5" />
      <path d="M9 5.5V9l2.5 1.5" />
    </svg>
  );
}

export function CalendarIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="2.5" y="4" width="13" height="11.5" rx="2" />
      <path d="M2.5 7.5h13M6 2.5V5M12 2.5V5" />
    </svg>
  );
}

/** Date → `"AAAA-MM-DD"`. */
export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Hoy en local como `"AAAA-MM-DD"`. */
export function todayISO(): string {
  return toISODate(new Date());
}

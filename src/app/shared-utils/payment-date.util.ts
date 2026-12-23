/** Local calendar date as yyyy-MM-dd (toISOString would give the UTC date). */
export function toDateInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayDateInput(): string {
  return toDateInput(new Date());
}

/** Date chosen by staff as the date-time the backend expects; keeps the clock time when it is today. */
export function toPaymentDateTime(dateInput: string): string {
  const day = String(dateInput).slice(0, 10);
  if (day !== todayDateInput()) return `${day}T00:00:00`;
  return `${day}T${new Date().toTimeString().slice(0, 8)}`;
}

const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Today's date (UTC) in YYYY-MM-DD form. Clients always send their local date explicitly. */
export function todayDateOnly(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

export function isValidDateOnly(value) {
  if (typeof value !== 'string' || !DATE_ONLY_RE.test(value)) return false;
  const date = new Date(`${value}T12:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return false;
  return date.toISOString().slice(0, 10) === value;
}

/** Parse a YYYY-MM-DD string to a Date anchored at 12:00 UTC (avoids timezone date shifts). */
export function parseDateOnly(value) {
  if (!isValidDateOnly(value)) return null;
  return new Date(`${value}T12:00:00.000Z`);
}

export function toDateOnly(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

export function shiftDateOnly(dateStr, days) {
  const date = parseDateOnly(dateStr);
  if (!date) return null;
  date.setUTCDate(date.getUTCDate() + days);
  return toDateOnly(date);
}

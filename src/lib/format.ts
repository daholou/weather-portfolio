const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Weekday of a local date string "YYYY-MM-DD…", independent of the browser's timezone. */
export function weekday(isoLocal: string): string {
  const [y, m, d] = isoLocal.slice(0, 10).split('-').map(Number);
  return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

/** "2026-01-01T13:00" → "Thu 13:00" */
export function formatHour(isoLocal: string): string {
  return `${weekday(isoLocal)} ${isoLocal.slice(11, 16)}`;
}

/** "2026-01-01" → "Thu 1" */
export function formatDay(isoDate: string): string {
  return `${weekday(isoDate)} ${Number(isoDate.slice(8, 10))}`;
}

export function formatValue(value: number | null, unit: string, digits = 1): string {
  return value === null ? '—' : `${value.toFixed(digits)} ${unit}`;
}

export function formatScore(score: number | null): string {
  return score === null ? '—' : String(Math.round(score));
}

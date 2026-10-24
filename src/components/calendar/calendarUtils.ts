/** Weekday labels, Monday first, as the app's calendar and schedule show them. */
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export const WEEKDAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

/** A bare "YYYY-MM-DD" is a local calendar date; anything else is parsed as an instant. */
export function toDate(value: Date | string): Date {
  if (value instanceof Date) return value;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(value);
}

export const dateKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
export const sameDay = (a: Date, b: Date) => dateKey(a) === dateKey(b);

/** Monday = 0 … Sunday = 6. */
export const mondayIndex = (d: Date) => (d.getDay() + 6) % 7;

export function addDays(d: Date, n: number): Date {
  const next = new Date(d);
  next.setDate(d.getDate() + n);
  return next;
}

export function weekDaysFor(date: Date): Date[] {
  const monday = addDays(date, -mondayIndex(date));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** The 42 days (6 weeks, Monday first) shown for `date`'s month. */
export function monthGridDays(date: Date): Date[] {
  const first = new Date(date.getFullYear(), date.getMonth(), 1);
  const start = addDays(first, -mondayIndex(first));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export const formatTime = (d: Date) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
export const formatHour = (h: number) => new Date(2000, 0, 1, h).toLocaleTimeString([], { hour: 'numeric' });

/** 9:30 AM for minutes after midnight; whole hours drop the ":00". */
export function minuteLabel(mins: number): string {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  const ampm = h >= 12 ? 'PM' : 'AM';
  return m === 0 ? `${h % 12 || 12} ${ampm}` : `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ampm}`;
}

/** "Oct 20 – 26, 2026", or "Oct 27 – Nov 2, 2026" across months. Built by hand
 * because Intl's day+year-without-month pattern is broken in some engines. */
export function weekRangeLabel(days: Date[]): string {
  const [start, end] = [days[0], days[days.length - 1]];
  const startLabel = start.toLocaleDateString([], { month: 'short', day: 'numeric' });
  const endLabel = start.getMonth() === end.getMonth()
    ? `${end.getDate()}, ${end.getFullYear()}`
    : end.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  return `${startLabel} – ${endLabel}`;
}

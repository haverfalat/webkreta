import { format, isValid, parse, parseISO } from 'date-fns';

const schoolCalendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Budapest',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function microsoftDate(value: string): Date | null {
  const match = /^\/Date\((-?\d+)(?:[+-]\d{4})?\)\/$/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]));
  return isValid(date) ? date : null;
}

export function normalizeDate(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  const text = value.trim();
  const microsoft = microsoftDate(text);
  if (microsoft) return schoolCalendar.format(microsoft);
  const iso = parseISO(text);
  if (isValid(iso)) {
    if (/[Tt].*(?:[Zz]|[+-]\d{2}(?::?\d{2})?)$/.test(text)) return schoolCalendar.format(iso);
    return format(iso, 'yyyy-MM-dd');
  }
  const hungarian = parse(text, 'yyyy. M. d.', new Date(0));
  return isValid(hungarian) ? format(hungarian, 'yyyy-MM-dd') : null;
}

export function normalizeTimestamp(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  const text = value.trim();
  const microsoft = microsoftDate(text);
  if (microsoft) return microsoft.toISOString();
  const iso = parseISO(text);
  if (!isValid(iso)) return null;
  return /[Tt].*(?:[Zz]|[+-]\d{2}(?::?\d{2})?)$/.test(text) ? iso.toISOString() : text;
}

export function schoolToday(): string {
  return schoolCalendar.format(new Date());
}

export function isCalendarDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && normalizeDate(value) === value;
}

export function compareDates(a: string | null, b: string | null, order = 'newest'): number {
  if (a === null || b === null) return Number(a === null) - Number(b === null);
  return order === 'oldest' ? a.localeCompare(b) : b.localeCompare(a);
}

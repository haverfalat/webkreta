import type { ListOptions } from '../types/index.js';
import { compareDates } from './dates.js';

export function validateLimit(limit: number | undefined): void {
  if (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 0))
    throw new TypeError('limit must be a non-negative integer');
}

export function limit<T>(values: T[], options: ListOptions = {}): T[] {
  validateLimit(options.limit);
  return options.limit === undefined ? values : values.slice(0, options.limit);
}

export function uniqueBy<T>(values: T[], key: (value: T) => unknown): T[] {
  return [...new Map(values.map((value) => [key(value), value])).values()];
}

export function newestFirst<T>(values: T[], date: (value: T) => string | null): T[] {
  return [...values].sort((a, b) => compareDates(date(a), date(b)));
}

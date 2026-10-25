import { createApiError } from '../errors.js';
import type { RecordData } from '../types/index.js';

export function record(value: unknown): RecordData {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw createApiError(200, '/', 'Unexpected service record');
  return value as RecordData;
}
export function records(value: unknown): RecordData[] {
  const items = Array.isArray(value)
    ? value
    : value && typeof value === 'object'
      ? ['items', 'data', 'Data', 'results', 'talalatok', 'lista', 'tananyagok']
          .map((key) => (value as RecordData)[key])
          .find(Array.isArray)
      : null;
  if (value === null) return [];
  if (!Array.isArray(items)) throw createApiError(200, '/', 'Unexpected service list response');
  return items.map(record);
}
export function text(value: unknown): string {
  return typeof value === 'string' ? value : value == null ? '' : String(value);
}
export function nullableText(value: unknown): string | null {
  return value == null ? null : text(value);
}
export function id(value: unknown): string {
  if (value === null || value === undefined || text(value) === '')
    throw new TypeError('A non-empty ID is required');
  return encodeURIComponent(text(value));
}

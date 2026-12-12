import { load } from 'cheerio';
import { text } from './records.js';

export function plainText(value: unknown): string {
  const $ = load(text(value), null, false);
  $('script,style').remove();
  $('br').replaceWith('\n');
  $('p,div,li').append('\n');
  return $.root().text().trim();
}
export function labelValueFields(html: string, prefix = ''): Record<string, string> {
  const $ = load(text(html), null, false);
  const fields: Record<string, string> = {};
  $('label.windowInputLabel[for]').each((_, element) => {
    const name = $(element).attr('for');
    if (!name || !name.startsWith(prefix)) return;
    const value = $(`label.windowInputValue[displayfor="${name}"]`)
      .first()
      .text()
      .replace(/\s+/g, ' ')
      .trim();
    fields[name.slice(prefix.length)] = value;
  });
  return fields;
}
export function parsedData<T>(value: T): T {
  if (typeof value === 'string' && /<\/?[a-z][^>]*>|<!--|<!doctype/i.test(value)) {
    if (/^\s*[\[{]/.test(value)) {
      try {
        return JSON.stringify(parsedData(JSON.parse(value))) as T;
      } catch {}
    }
    return plainText(value) as T;
  }
  if (Array.isArray(value)) return value.map(parsedData) as T;
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, parsedData(item)]),
    ) as T;
  return value;
}

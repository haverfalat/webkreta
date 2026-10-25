import { load } from 'cheerio';
import { createAuthenticationError } from '../errors.js';

export function parseForm(
  html: string,
  field?: string,
): { action: string; fields: URLSearchParams } {
  const $ = load(html);
  const form = field
    ? $('form')
        .filter((_, e) => $(e).find(`input[name="${field}"]`).length > 0)
        .first()
    : $('form').first();
  if (!form.length) throw createAuthenticationError('Expected authentication form was not found');
  const fields = new URLSearchParams();
  form.find('input[name]').each((_, el) => {
    const input = $(el);
    const type = input.attr('type');
    if (
      type === 'submit' ||
      type === 'button' ||
      ((type === 'checkbox' || type === 'radio') && input.attr('checked') === undefined)
    )
      return;
    fields.append(input.attr('name')!, input.attr('value') ?? '');
  });
  return { action: form.attr('action') ?? '', fields };
}

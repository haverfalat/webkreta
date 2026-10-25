import { load } from 'cheerio';
import { parsedData, plainText } from '../utils/html.js';

export function viewFields(html: string): Record<string, string> {
  const $ = load(html),
    fields: Record<string, string> = {};
  $('[displayfor]').each((_, el) => {
    fields[$(el).attr('displayfor')!] = plainText($(el).html());
  });
  $('input[name],textarea[name],select[name]').each((_, el) => {
    const e = $(el),
      name = e.attr('name')!;
    if (/token|password|verification/i.test(name)) return;
    const value = e.val();
    fields[name] = Array.isArray(value) ? value.join(', ') : (value ?? '');
  });
  return parsedData(fields);
}

export function viewTables(html: string): string[][][] {
  const $ = load(html);
  return $('table')
    .toArray()
    .map((table) =>
      $(table)
        .find('tr')
        .toArray()
        .map((row) =>
          $(row)
            .find('th,td')
            .toArray()
            .map((cell) => plainText($(cell).html())),
        ),
    );
}

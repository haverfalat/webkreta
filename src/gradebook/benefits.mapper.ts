import { parsedData, plainText } from '../utils/html.js';
import { viewFields, viewTables } from './views.js';

export function parseBenefits(html: string, type: string) {
  return parsedData({
    type,
    fields: viewFields(html),
    tables: viewTables(html),
    text: plainText(html),
  });
}

import type { RecordData } from '../../types/index.js';
import { normalizeDate } from '../../utils/dates.js';
import { parsedData, plainText } from '../../utils/html.js';
import { text } from '../../utils/records.js';

export function normalizeNoticeboardEntry(row: RecordData) {
  return parsedData({
    source: row,
    author: text(row.Nev),
    authorRole: text(row.Munkakor),
    date: normalizeDate(row.Idopont),
    title: text(row.EsemenyCime),
    body: plainText(row.EsemenySzovege),
  });
}

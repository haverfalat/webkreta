import type { RecordData } from '../types/index.js';
import { parsedData } from '../utils/html.js';
import { text } from '../utils/records.js';

export function normalizeAssignmentFile(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.id),
    name: text(row.fajlNev ?? row.nev),
    size: typeof row.fajlMeretByte === 'number' ? row.fajlMeretByte : null,
    extension: text(row.kiterjesztes),
  });
}

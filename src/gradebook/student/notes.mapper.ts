import type { Note, NoteEntry } from '../../types/index.js';
import { normalizeDate } from '../../utils/dates.js';
import { parsedData, plainText } from '../../utils/html.js';

export function normalizeNote(record: Note): NoteEntry {
  return parsedData({
    source: record,
    id: record.ID,
    date: normalizeDate(record.Datum),
    title: record.Cim,
    content: plainText(record.TartalomWeb ?? record.Tartalom),
    teacher: record.Tanar,
    type: record.Tipus_DNAME,
  });
}

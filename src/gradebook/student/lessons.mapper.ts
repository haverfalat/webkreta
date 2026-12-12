import type { Lesson, LessonEntry } from '../../types/index.js';
import { normalizeDate } from '../../utils/dates.js';
import { parsedData, plainText } from '../../utils/html.js';

export function normalizeLesson(record: Lesson): LessonEntry {
  return parsedData({
    source: record,
    id: record.ID,
    date: normalizeDate(record.Datum),
    lessonNumber: record.OraSorsz,
    subject: record.TargyNev,
    teacher: record.TanarNev,
    room: record.HelyNev,
    topic: plainText(record.Tema),
    group: record.OsztCsopNev,
  });
}

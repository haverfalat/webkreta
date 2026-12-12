import type { TeacherTimetableEntry, TimetableEvent } from '../../types/index.js';
import { normalizeDate, normalizeTimestamp } from '../../utils/dates.js';
import { parsedData } from '../../utils/html.js';
import { nullableText } from '../../utils/records.js';
import { normalizeTimetable, titleLines } from '../timetable.mapper.js';

export function normalizeTeacherEvent(event: TimetableEvent): TeacherTimetableEntry {
  const lines = titleLines(event.title);
  const base = normalizeTimetable(event, lines);
  const head = lines[0] ?? '';
  const subject = base.subject;
  const cut = subject && head.startsWith(subject + ' - ') ? subject.length + 3 : -1;
  const group = cut >= 0 ? head.slice(cut) : head.includes(' - ') ? head.split(' - ').pop()! : null;
  return parsedData({
    ...base,
    start: normalizeTimestamp(event.orarendViewStart) ?? base.start,
    end: normalizeTimestamp(event.orarendViewEnd) ?? base.end,
    group: group || null,
    room: lines[1] ?? null,
    teacher: lines.length >= 3 ? lines[lines.length - 1]! : null,
    date: normalizeDate(event.datum),
    startTime: nullableText(event.OraKezdete),
    endTime: nullableText(event.OraVege),
    weekPattern: nullableText(event.hetirend),
    color: nullableText(event.color),
  });
}

import { createApiError } from '../errors.js';
import type {
  GridResource,
  Homework,
  HomeworkEntry,
  TimetableEntry,
  TimetableOptions,
  Transport,
} from '../types/index.js';
import { normalizeDate, schoolToday } from '../utils/dates.js';
import { parsedData } from '../utils/html.js';
import { normalizeHomework } from './homework.mapper.js';
import { normalizeTimetable, normalizeWeek } from './timetable.mapper.js';
import { getEvents, getWeeks } from './timetable.query.js';

export async function timetable(http: Transport, options?: TimetableOptions) {
  return (await getEvents(http, options)).map(normalizeTimetable);
}
export async function substitutions(http: Transport, options?: TimetableOptions) {
  return (await timetable(http, options)).filter((event) => event.substitution);
}
export async function cancellations(http: Transport, options?: TimetableOptions) {
  return (await timetable(http, options)).filter((event) => event.cancelled);
}
export async function changes(http: Transport, options?: TimetableOptions) {
  return (await timetable(http, options)).filter((event) => event.substitution || event.cancelled);
}
export async function weeks(http: Transport) {
  return (await getWeeks(http)).map(normalizeWeek);
}
export async function lesson(
  http: Transport,
  homework: GridResource<Homework, HomeworkEntry>,
  eventOrId: TimetableEntry | string | number,
  date = schoolToday(),
) {
  const entry =
    typeof eventOrId === 'object'
      ? eventOrId
      : (await timetable(http, { start: date })).find((row) => row.id === String(eventOrId));
  if (!entry) throw createApiError(404, '/timetable', 'Lesson not found for this date');
  const assignments = (await homework.all({ data: { RegiHaziFeladatokElrejtese: false } })).filter(
    (row) =>
      String(row.EventId) === entry.id &&
      (!entry.start || normalizeDate(row.OraDatuma) === normalizeDate(entry.start)),
  );
  return parsedData({ ...entry, homework: assignments.map(normalizeHomework) });
}

import type {
  Query,
  RecordData,
  TimetableEvent,
  TimetableOptions,
  Transport,
} from '../types/index.js';
import { schoolToday } from '../utils/dates.js';
import { endpoints } from './endpoints.js';

function checkDate(value: string): void {
  if (!/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value) || !Number.isFinite(Date.parse(value)))
    throw new TypeError('Use an ISO date, for example 2026-10-19');
}

export function getEvents(
  http: Transport,
  options: TimetableOptions = { start: schoolToday() },
): Promise<TimetableEvent[]> {
  return http.json(endpoints.timetable, { query: calendarQuery(options) });
}

export function calendarQuery(options: TimetableOptions, defaults: Query = {}): Query {
  checkDate(options.start);
  checkDate(options.end ?? options.start);
  if (Date.parse(options.end ?? options.start) < Date.parse(options.start))
    throw new TypeError('end must be on or after start');
  return {
    tanarId: -1,
    osztalyCsoportId: -1,
    tanuloId: -1,
    teremId: -1,
    kellCsengetesiRendMegjelenites: false,
    csakOrarendiOra: false,
    kellTanoranKivuliFoglalkozasok: false,
    kellTevekenysegek: false,
    kellTanevRendje: true,
    szuresTanevRendjeAlapjan: false,
    kellOraTemaTooltip: 'True',
    start: options.start,
    end: options.end ?? new Date(Date.parse(options.start) + 86_400_000).toISOString().slice(0, 10),
    ...defaults,
    ...options.query,
  };
}

export function getWeeks(http: Transport): Promise<RecordData[]> {
  return http.json(endpoints.weeks);
}

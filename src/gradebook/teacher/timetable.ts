import { createApiError, isApiError } from '../../errors.js';
import type {
  ClassRoomTimetableOptions,
  Query,
  TeacherTimetableOptions,
  TimetableEvent,
  Transport,
} from '../../types/index.js';
import { schoolToday } from '../../utils/dates.js';
import { normalizeTeacherEvent } from './mapper.js';
import { calendarQuery } from '../timetable.query.js';

import { teacherEndpoints as paths } from './endpoints.js';

export function createTeacherTimetable(http: Transport) {
  let cachedId: Promise<string | null> | undefined;

  function findId(): Promise<string | null> {
    if (!cachedId) {
      const pending = http
        .text(paths.page)
        .then((html) => /setCalendarTanarId\(\s*["'](\d+)["']\s*\)/.exec(html)?.[1] ?? null)
        .catch((error: unknown) => {
          if (isApiError(error) && [403, 404].includes(error.status)) return null;
          if (cachedId === pending) cachedId = undefined;
          throw error;
        });
      cachedId = pending;
    }
    return cachedId;
  }

  async function id(): Promise<string> {
    const teacherId = await findId();
    if (teacherId === null)
      throw createApiError(200, paths.page, 'Teacher ID not found; is this a teacher account?');
    return teacherId;
  }

  async function events(
    path: string,
    options: TeacherTimetableOptions,
    teacherId: string,
    filter: Query = {},
  ) {
    const rows = await http.json<TimetableEvent[]>(path, {
      query: calendarQuery(options, {
        tanarId: teacherId,
        kellCsengetesiRendMegjelenites: true,
        kellOraTemaTooltip: true,
        ...filter,
      }),
    });
    return rows.map(normalizeTeacherEvent);
  }

  async function timetable(options: TeacherTimetableOptions = { start: schoolToday() }) {
    const teacherId = options.teacherId != null ? String(options.teacherId) : await id();
    return events(options.teacherId != null ? paths.search : paths.timetable, options, teacherId);
  }
  async function search(options: TeacherTimetableOptions) {
    if (options.teacherId == null) throw new TypeError('teacherId is required');
    return events(paths.search, options, String(options.teacherId));
  }
  async function byFilter(filter: Query, options: ClassRoomTimetableOptions) {
    return events(paths.search, options, '-1', filter);
  }
  const classTimetable = (options: ClassRoomTimetableOptions) => {
    if (options.classId == null) throw new TypeError('classId is required');
    return byFilter({ osztalyCsoportId: options.classId }, options);
  };
  const roomTimetable = (options: ClassRoomTimetableOptions) => {
    if (options.roomId == null) throw new TypeError('roomId is required');
    return byFilter({ teremId: options.roomId }, options);
  };
  return {
    id,
    findId,
    timetable,
    search,
    classTimetable,
    roomTimetable,
    reset: () => {
      cachedId = undefined;
    },
  };
}

import type {
  AccountRole,
  CalendarOptions,
  TargetedCalendarOptions,
  TeacherTimetableEntry,
  TimetableEntry,
} from '../types/index.js';
import { schoolToday } from '../utils/dates.js';
import type { createStudentClient } from './student/client.js';
import type { createTeacher } from './teacher/client.js';

export function createCalendar(
  student: ReturnType<typeof createStudentClient>['api'],
  teacher: ReturnType<typeof createTeacher>,
  configuredRole?: AccountRole,
) {
  async function accountRole(): Promise<AccountRole> {
    return configuredRole ?? ((await teacher.findId()) === null ? 'student' : 'teacher');
  }

  function timetable(options: TargetedCalendarOptions): Promise<TeacherTimetableEntry[]>;
  function timetable(options?: CalendarOptions): Promise<TimetableEntry[]>;
  async function timetable(options: CalendarOptions = {}): Promise<TimetableEntry[]> {
    const { start = schoolToday(), end, query, studentId, classId, roomId, teacherId } = options;
    const range = end === undefined ? { start } : { start, end };
    const nativeQuery = { ...query };
    for (const key of ['tanarId', 'osztalyCsoportId', 'tanuloId', 'teremId'])
      delete nativeQuery[key];
    const nativeOptions = { ...range, query: nativeQuery };
    const targets = [studentId, classId, roomId, teacherId].filter((id) => id !== undefined);
    if (targets.length > 1) throw new TypeError('Choose one timetable target');
    if (targets.some((id) => !/^\d+$/.test(String(id))))
      throw new TypeError('Invalid timetable target ID');
    if (studentId !== undefined) return teacher.student.timetable(studentId, range);
    if (classId !== undefined) return teacher.classTimetable({ ...nativeOptions, classId });
    if (roomId !== undefined) return teacher.roomTimetable({ ...nativeOptions, roomId });
    if (teacherId !== undefined) return teacher.search({ ...nativeOptions, teacherId });
    return (await accountRole()) === 'teacher'
      ? teacher.timetable(nativeOptions)
      : student.timetable(nativeOptions);
  }

  return {
    accountRole,
    timetable,
    substitutions: async (options?: CalendarOptions) =>
      (await timetable(options)).filter((entry) => entry.substitution),
    cancellations: async (options?: CalendarOptions) =>
      (await timetable(options)).filter((entry) => entry.cancelled),
    changes: async (options?: CalendarOptions) =>
      (await timetable(options)).filter((entry) => entry.substitution || entry.cancelled),
  };
}

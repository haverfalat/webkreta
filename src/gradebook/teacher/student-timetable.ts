import { createApiError } from '../../errors.js';
import type {
  ClassRoomTimetableOptions,
  RecordData,
  TeacherStudentTimetableOptions,
  TeacherTimetableEntry,
} from '../../types/index.js';
import { uniqueBy } from '../../utils/collections.js';
import { normalizeDate, compareDates } from '../../utils/dates.js';
import { teacherEndpoints } from './endpoints.js';
import { calendarQuery } from '../timetable.query.js';

export async function studentTimetable(
  studentId: string | number,
  options: TeacherStudentTimetableOptions,
  groups: (id: string | number) => Promise<RecordData[]>,
  timetable: (options: ClassRoomTimetableOptions) => Promise<TeacherTimetableEntry[]>,
): Promise<TeacherTimetableEntry[]> {
  const { start, end } = options;
  const range = end === undefined ? { start } : { start, end };
  calendarQuery(range);
  const memberships = await groups(studentId);
  if (!memberships.length)
    throw createApiError(
      200,
      teacherEndpoints.studentGrids.groups(),
      'Student memberships unavailable',
    );
  const result: TeacherTimetableEntry[] = [];
  for (const membership of memberships) {
    const groupId = membership.OsztalyCsoportId;
    if (groupId == null)
      throw createApiError(
        200,
        teacherEndpoints.studentGrids.groups(),
        'Membership group ID unavailable',
      );
    const from = normalizeDate(membership.ErvKezd);
    const to = normalizeDate(membership.ErvVeg);
    const entries = await timetable({ ...range, classId: String(groupId) });
    for (const entry of entries) {
      const date = normalizeDate(entry.date ?? entry.start);
      if (
        date &&
        !entry.deleted &&
        !entry.allDay &&
        (!from || date >= from) &&
        (!to || date <= to) &&
        entry.group === membership.Nev
      )
        result.push(entry);
    }
  }
  return uniqueBy(result, (entry) =>
    JSON.stringify([entry.id, entry.start, entry.end, entry.group, entry.subject, entry.room]),
  ).sort((a, b) => compareDates(a.start, b.start, 'oldest'));
}

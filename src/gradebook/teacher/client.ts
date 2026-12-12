import type {
  Query,
  TeacherLookup,
  TeacherStudentTimetableOptions,
  Transport,
} from '../../types/index.js';
import { parsedData } from '../../utils/html.js';
import { createGridResource } from '../grid.js';
import { lookup as readLookup } from '../lookups.js';
import { studentTimetable } from './student-timetable.js';
import { createTeacherStudents } from './students.js';
import { createTeacherTimetable } from './timetable.js';
import { teacherEndpoints as paths } from './endpoints.js';

export function createTeacher(http: Transport) {
  const timetable = createTeacherTimetable(http);
  const lookup = (path: string, query: Query = {}) => readLookup(http, path, query);
  const { students, taughtStudents, student } = createTeacherStudents(http);
  const studentApi = {
    ...student,
    timetable: (studentId: string | number, options: TeacherStudentTimetableOptions) =>
      studentTimetable(studentId, options, student.groups, timetable.classTimetable),
  };
  async function teachers(): Promise<TeacherLookup[]> {
    return (await lookup(paths.teachers)).map((row) =>
      parsedData({ ...row, teacherName: row.name.replace(/\s*\([^()]*\)\s*$/, '').trim() }),
    );
  }

  return {
    ...timetable,
    teachers,
    students,
    taughtStudents,
    student: studentApi,
    rooms: () => lookup(paths.rooms),
    classesByGrade: () => lookup(paths.classesByGrade),
    curriculum: createGridResource(http, paths.curriculum),
    classes: () => lookup(paths.classes),
    classGroups: () => lookup(paths.classGroups),
    subjects: () => lookup(paths.subjects),
  };
}

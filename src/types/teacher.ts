import type { createTeacher } from '../gradebook/teacher/client.js';
import type { GridReadOptions } from './gradebook.js';
import type { Query } from './http.js';
import type { Lookup } from './lookups.js';
import type { TimetableEntry, TimetableEvent, TimetableOptions } from './timetable.js';

export interface TeacherTimetableOptions {
  start: string;
  end?: string;
  teacherId?: string | number;
  query?: Query;
}
export interface ClassRoomTimetableOptions {
  start: string;
  end?: string;
  classId?: string | number;
  roomId?: string | number;
  query?: Query;
}
export interface TeacherTimetableEntry extends Omit<TimetableEntry, 'source' | 'teacher'> {
  source: TimetableEvent;
  group: string | null;
  teacher: string | null;
  date: string | null;
  startTime: string | null;
  endTime: string | null;
  weekPattern: string | null;
  color: string | null;
}
export interface TeacherStudentsOptions {
  classId: string | number;
}
export interface TeacherTaughtStudentsOptions {
  onlyFailures?: boolean;
}
export interface TeacherStudent {
  source: Record<string, unknown>;
  id: string;
  name: string;
  nameWithoutTitle: string;
  classId: string | null;
  className: string | null;
}
export interface TeacherTaughtSubject {
  id: string | null;
  name: string | null;
}
export interface TeacherTaughtStudent extends TeacherStudent {
  rows: Record<string, unknown>[];
  groups: string[];
  subjects: TeacherTaughtSubject[];
  types: string[];
}
export interface TeacherStudentGradesOptions extends GridReadOptions {
  classId?: string | number;
  oktatasiNevelesiFeladatId?: string | number;
  tanuloCsoportId?: string | number;
  isOsztalyAtlagMegjelenik?: boolean;
}
export interface TeacherStudentPersonalData {
  source: { fields: Record<string, string> };
  id: string;
  name: string | null;
  nameWithoutTitle: string | null;
  firstName: string | null;
  lastName: string | null;
  title: string | null;
  birthName: string | null;
  birthDate: string | null;
  birthPlace: string | null;
  birthCountry: string | null;
  nationality: string | null;
  gender: string | null;
  oktatasiAzonosito: string | null;
  tajNumber: string | null;
  taxId: string | null;
  username: string | null;
  motherName: string | null;
}
export interface TeacherLookup extends Lookup {
  teacherName: string;
}
export type TeacherClientApi = Omit<ReturnType<typeof createTeacher>, 'reset'>;

export type TeacherStudentTimetableOptions = Pick<TimetableOptions, 'start' | 'end'>;

import type { TimetableEntry, TimetableEvent } from './timetable.js';
import type { Lookup } from './lookups.js';
import type { Query } from './http.js';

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
export interface TeacherStudent {
  source: Record<string, unknown>;
  id: string;
  name: string;
  nameWithoutTitle: string;
  classId: string | null;
  className: string | null;
}
export interface TeacherLookup extends Lookup {
  teacherName: string;
}
export interface TeacherClientApi {
  id(): Promise<string>;
  timetable(options?: TeacherTimetableOptions): Promise<TeacherTimetableEntry[]>;
  search(options: TeacherTimetableOptions): Promise<TeacherTimetableEntry[]>;
  classTimetable(options: ClassRoomTimetableOptions): Promise<TeacherTimetableEntry[]>;
  roomTimetable(options: ClassRoomTimetableOptions): Promise<TeacherTimetableEntry[]>;
  teachers(): Promise<TeacherLookup[]>;
  classGroups(): Promise<Lookup[]>;
  subjects(): Promise<Lookup[]>;
}

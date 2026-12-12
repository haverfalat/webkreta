import type { ApiSource, RecordData } from './common.js';
import type { Query } from './http.js';

export interface TimetableOptions {
  start: string;
  end?: string;
  query?: Query;
}
type TimetableTargetKey = 'teacherId' | 'studentId' | 'classId' | 'roomId';

type TimetableTarget = {
  [Key in TimetableTargetKey]: Record<Key, string | number> &
    Partial<Record<Exclude<TimetableTargetKey, Key>, never>>;
}[TimetableTargetKey];

interface CalendarRange extends Omit<TimetableOptions, 'start'> {
  start?: string;
}

export type TargetedCalendarOptions = CalendarRange & TimetableTarget;
export type CalendarOptions =
  TargetedCalendarOptions | (CalendarRange & Partial<Record<TimetableTargetKey, never>>);

export interface TimetableEvent extends RecordData {
  id?: string | number;
  title?: string;
  start?: string;
  end?: string;
  oraType?: number;
  helyettesitesId?: number | null;
  helyettesitoId?: number | null;
  isElmaradt?: boolean;
  Torolt?: boolean;
  Tantargy?: string | null;
  Tema?: string;
  hanyadikora?: number;
  TooltipMsg?: string | null;
}
export interface TimetableEntry extends ApiSource<TimetableEvent> {
  id: string;
  start: string | null;
  end: string | null;
  subject: string;
  teacher: string | null;
  room: string | null;
  title: string;
  topic: string;
  lessonNumber: number | null;
  typeId: number | null;
  cancelled: boolean;
  substitution: boolean;
  hasHomework: boolean;
  hasAssessment: boolean;
  assessmentIds: string[];
  assessmentDescription: string;
  homeworkCompleted: boolean;
  homeworkOverdue: boolean;
  allDay: boolean;
  online: boolean;
  digital: boolean;
  deleted: boolean;
  digitalDevice: string | null;
  digitalPlatform: string | null;
  digitalSupportTools: string[];
  subjectCategory: string | null;
  subjectCategoryId: string | null;
  bellScheduleId: string | null;
  substitutionId: string | null;
  substituteTeacherId: string | null;
}

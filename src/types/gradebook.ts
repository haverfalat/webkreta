import type { createGridResource } from '../gradebook/grid.js';
import type { normalizeWorkplace } from '../gradebook/institute.mapper.js';
import type { normalizeContact } from '../gradebook/student/profile.mapper.js';
import type {
  normalizeAbsence,
  normalizeAssessment,
  normalizeCertificate,
  normalizeCommunityService,
  normalizeProgram,
} from '../gradebook/student/records.mapper.js';
import type { ApiSource, RecordData } from './common.js';
import type { Query } from './http.js';

export interface Lesson extends RecordData {
  ID: number;
  Datum: string;
  OraSorsz: number;
  TargyNev: string;
  TanarNev: string;
  HelyNev: string;
  Tema: string;
  OsztCsopNev: string;
}
export interface Homework extends RecordData {
  ID: number;
  TantargyId: number;
  TantargyNev: string;
  TanarNeve: string;
  HelyettesitoNev: string | null;
  HaziFeladatSzoveg: string;
  HaziFeladatHatarido: string;
  HaziFeladatRogzitesDatuma: string;
  HaziFeladatId: number;
  EventId: number;
  OraDatuma?: string;
  MegoldottHF_BOOL: boolean;
}
export interface Note extends RecordData {
  ID: number;
  TanuloId: number;
  Datum: string;
  Cim: string;
  Tartalom: string;
  TartalomWeb: string;
  Tanar: string;
  Tipus_DNAME: string;
}
export interface SchoolWorkplace extends RecordData {
  ID: number;
  Nev: string;
  Iranyitoszam: string;
  Varos: string;
  Telefon: string;
  Email: string;
  Szekhely_BOOL: boolean;
}

export interface HomeworkEntry extends ApiSource<Homework> {
  id: number;
  subjectId: number;
  subject: string;
  teacher: string;
  description: string;
  assignedDate: string | null;
  dueDate: string | null;
  completed: boolean;
  eventId: string | null;
  lessonId: string | null;
  lessonDate: string | null;
  lessonNumber: number | null;
  groupId: string | null;
  group: string;
  recordedAt: string | null;
  visibleAt: string | null;
  submissionTypeId: string | null;
  attachmentPolicyId: string | null;
}
export interface LessonEntry extends ApiSource<Lesson> {
  id: number;
  date: string | null;
  lessonNumber: number;
  subject: string;
  teacher: string;
  room: string;
  topic: string;
  group: string;
}
export interface NoteEntry extends ApiSource<Note> {
  id: number;
  date: string | null;
  title: string;
  content: string;
  teacher: string;
  type: string;
}

export type GridResource<T = RecordData, Result = T> = ReturnType<
  typeof createGridResource<T, Result>
>;
export type Absence = ReturnType<typeof normalizeAbsence>;
export type Certificate = ReturnType<typeof normalizeCertificate>;
export type Assessment = ReturnType<typeof normalizeAssessment>;
export type CommunityService = ReturnType<typeof normalizeCommunityService>;
export type SchoolProgram = ReturnType<typeof normalizeProgram>;
export type Workplace = ReturnType<typeof normalizeWorkplace>;
export type Contact = ReturnType<typeof normalizeContact>;

export interface GridResponse<T = RecordData> extends RecordData {
  Data: T[] | null;
  Total: number;
  Errors?: unknown;
  AggregateResults?: unknown;
}
export interface GridOptions {
  page?: number;
  pageSize?: number;
  sort?: string;
  filter?: string;
  group?: string;
  data?: RecordData;
  query?: Query;
}
export interface GridReadOptions extends GridOptions {
  limit?: number;
}

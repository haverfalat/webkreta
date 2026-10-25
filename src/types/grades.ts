import type { ApiSource, RecordData } from './common.js';

export interface StudentContext {
  studentId: string;
  educationTaskId: string;
  groupId?: string;
}
export interface GradeSubject extends RecordData {
  ID: number;
  TantargyId: number | null;
  TantargyNev: string;
  Atlag: number | null;
  OsztalyAtlag: number | null;
}
export interface GradeEntry {
  source: RecordData;
  recordedAt: string | null;
  updatedAt: string | null;
  percentage: number | null;
  type: string | null;
  typeId: string | null;
  lessonId: string | null;
  deleted: boolean;
  id: string;
  subjectId: number;
  subject: string;
  period: string;
  value: number | string;
  displayValue: string;
  date: string | null;
  teacher: string;
  topic: string;
  mode: string;
  weightPercent: number | null;
}
export interface GradesOptions {
  limit?: number;
  subjectId?: string | number;
  since?: string;
  until?: string;
  order?: 'newest' | 'oldest';
}
export interface GradeSubjectSummary extends ApiSource<GradeSubject> {
  id: number;
  name: string;
  average: number | null;
  averagePercent: number | null;
  classAverage: number | null;
  gradeCount: number;
}

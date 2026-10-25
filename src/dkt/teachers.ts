import type { DktRequest } from '../types/index.js';
import { record, records } from '../utils/records.js';
import { endpoints } from './endpoints.js';
import { normalizeTeacher, normalizeTeacherBoard } from './teachers.mapper.js';

export async function teachers(request: DktRequest) {
  return records(await request(endpoints.teachers)).map(normalizeTeacher);
}

export async function teacherBoard(request: DktRequest, teacherId: string | number) {
  const row = record(await request(endpoints.teacherBoard(teacherId)));
  return normalizeTeacherBoard(row);
}

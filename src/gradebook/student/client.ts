import type { Transport } from '../../types/index.js';
import { createBenefits } from './benefits.js';
import { createDocuments } from './documents.js';
import { createGrades } from './grades.js';
import { createNotes } from './notes.js';
import { createNoticeboard } from './noticeboard.js';
import { createProfile } from './profile.js';
import { createRecords } from './records.js';
import * as timetable from './timetable.js';

export function createStudentClient(http: Transport) {
  const grades = createGrades(http);
  const records = createRecords(http);
  const { profile, contacts } = createProfile(http);
  return {
    api: {
      ...records,
      grades,
      profile,
      contacts,
      timetable: timetable.timetable.bind(null, http),
      lesson: timetable.lesson.bind(null, http, records.homework),
      notes: createNotes(http),
      noticeboard: createNoticeboard(http),
      benefits: createBenefits(http),
      documents: createDocuments(http),
    },
    reset: grades.invalidate,
  };
}

import type { Query, Transport } from '../types/index.js';
import { parsedData } from '../utils/html.js';
import { createBenefits } from './benefits.js';
import { createDocuments } from './documents.js';
import { createGrades } from './grades.js';
import { createInstitute } from './institute.js';
import { getLookup } from './lookups.js';
import { createNotes } from './notes.js';
import { createNoticeboard } from './noticeboard.js';
import { createProfile } from './profile.js';
import { createRecords } from './records.js';
import { createTeacher } from './teacher.js';
import * as timetable from './timetable.js';

export function createGradebookClient(http: Transport) {
  const grades = createGrades(http);
  const records = createRecords(http);
  const lookups = {
    get: getLookup.bind(null, http),
    subjects: getLookup.bind(null, http, 'subjects'),
    absenceTypes: getLookup.bind(null, http, 'absenceTypes'),
    certificateTypes: getLookup.bind(null, http, 'certificateTypes'),
    schoolYears: getLookup.bind(null, http, 'schoolYears'),
  };
  const institute = createInstitute(http);
  const profile = createProfile(http);
  const notes = createNotes(http);
  const noticeboard = createNoticeboard(http);
  const benefits = createBenefits(http);
  const documents = createDocuments(http);
  const { reset: resetTeacher, ...teacher } = createTeacher(http);

  function get<T = unknown>(path: string, query?: Query): Promise<T> {
    const url = http.url(path);
    if (url.origin !== http.base || !/^\/api\/[^/]+\/Get[^/]*(?:\/[^/]+)?$/i.test(url.pathname))
      throw new TypeError('get() accepts read-only school API paths');
    return http.json<T>(path, query ? { query } : {}).then(parsedData);
  }

  const api = {
    ...records,
    grades,
    timetable: timetable.timetable.bind(null, http),
    substitutions: timetable.substitutions.bind(null, http),
    cancellations: timetable.cancellations.bind(null, http),
    changes: timetable.changes.bind(null, http),
    weeks: timetable.weeks.bind(null, http),
    lesson: timetable.lesson.bind(null, http, records.homework),
    lookups,
    institute,
    profile,
    me: profile.student,
    contacts: profile.contacts,
    notes,
    noticeboard,
    benefits,
    documents,
    teacher,
    get,
  };
  return {
    api,
    reset: () => {
      grades.invalidate();
      resetTeacher();
    },
  };
}

import type { Homework, HomeworkEntry, Lesson, LessonEntry, Transport } from '../../types/index.js';
import { endpoints } from '../endpoints.js';
import { createGridResource } from '../grid.js';
import { normalizeHomework } from './homework.mapper.js';
import { normalizeLesson } from './lessons.mapper.js';
import {
  normalizeAbsence,
  normalizeAssessment,
  normalizeCertificate,
  normalizeCommunityService,
  normalizeProgram,
} from './records.mapper.js';

export function createRecords(http: Transport) {
  const absences = createGridResource(
    http,
    endpoints.absences,
    {
      sort: 'MulasztasDatum-desc',
    },
    normalizeAbsence,
  );
  const certificates = createGridResource(
    http,
    endpoints.certificates,
    {
      sort: 'Kezdete-desc',
    },
    normalizeCertificate,
  );
  const lessons = createGridResource<Lesson, LessonEntry>(
    http,
    endpoints.lessons,
    {
      sort: 'Datum-desc~OraSorsz-desc',
    },
    normalizeLesson,
  );
  const homework = createGridResource<Homework, HomeworkEntry>(
    http,
    endpoints.homework,
    { sort: 'HaziFeladatHatarido-asc', data: { RegiHaziFeladatokElrejtese: true } },
    normalizeHomework,
  );
  const assessments = createGridResource(http, endpoints.assessments, {}, normalizeAssessment);
  const communityServiceRecords = createGridResource(
    http,
    endpoints.communityService,
    {},
    normalizeCommunityService,
  );
  const programs = {
    lep: createGridResource(http, endpoints.lep, {}, normalizeProgram),
    nep: createGridResource(http, endpoints.nep, {}, normalizeProgram),
  };
  return {
    absences,
    certificates,
    lessons,
    homework,
    assessments,
    communityService: communityServiceRecords,
    programs,
  };
}

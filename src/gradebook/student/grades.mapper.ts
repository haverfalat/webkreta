import { load } from 'cheerio';
import { createKretaError } from '../../errors.js';
import type {
  GradeEntry,
  GradeSubject,
  GradeSubjectSummary,
  RecordData,
} from '../../types/index.js';
import { normalizeDate, normalizeTimestamp } from '../../utils/dates.js';
import { parsedData, plainText } from '../../utils/html.js';
import { nullableText, text } from '../../utils/records.js';

export function parseGradeEntries(subject: GradeSubject): GradeEntry[] {
  const entries: GradeEntry[] = [];
  for (const [period, html] of Object.entries(subject)) {
    if (typeof html !== 'string' || !html.includes('data-tanuloertekelesid')) continue;
    const $ = load(html);
    $('[data-tanuloertekelesid]').each((_, element) => {
      const badge = $(element);
      const weight = badge.attr('data-suly')?.match(/(\d+(?:[.,]\d+)?)\s*%/);
      const value = badge.attr('data-tanuloertekeles') ?? badge.text().trim();
      entries.push(
        parsedData({
          source: { subject, attributes: { ...badge.attr() } },
          id: badge.attr('data-tanuloertekelesid')!,
          subjectId: subject.TantargyId ?? subject.ID,
          subject: subject.TantargyNev,
          period,
          value: /^-?\d+(?:[.,]\d+)?$/.test(value) ? Number(value.replace(',', '.')) : value,
          displayValue: badge.text().trim(),
          date: normalizeDate(badge.attr('data-datum')),
          teacher: badge.attr('data-ertekelonyomtatasinev') ?? '',
          topic: (badge.attr('data-ertekelestema') ?? '').replace(/^Téma:\s*/i, ''),
          mode: badge.attr('data-tipusmod') ?? '',
          weightPercent: weight ? Number(weight[1]!.replace(',', '.')) : null,
          recordedAt: null,
          updatedAt: null,
          percentage: null,
          type: nullableText(badge.attr('data-tipus')),
          typeId: nullableText(badge.attr('data-tipusid')),
          lessonId: null,
          deleted: false,
        }),
      );
    });
  }
  return entries;
}
export function normalizeGradeSubject(row: GradeSubject): GradeSubjectSummary {
  return parsedData({
    source: row,
    id: row.TantargyId ?? row.ID,
    name: row.TantargyNev,
    average: row.Atlag,
    averagePercent: typeof row.AtlagSzazalek === 'number' ? row.AtlagSzazalek : null,
    classAverage: row.OsztalyAtlag,
    gradeCount: new Set(parseGradeEntries(row).map((grade) => grade.id)).size,
  });
}

export function parseStudentContext(html: string) {
  const $ = load(html);
  const studentId =
    $('input[name="TanuloId"]').val()?.toString() ?? html.match(/tanuloId:\s*["'](\d+)["']/)?.[1];
  const educationTaskId = html.match(/oktatasiNevelesiFeladatId:\s*["'](\d+)["']/)?.[1];
  const groupId = html.match(/tanuloCsoportId:\s*["']?(\d+)/)?.[1];
  if (!studentId || !educationTaskId)
    throw createKretaError('Student context is missing from the grades page');
  return { studentId, educationTaskId, ...(groupId ? { groupId } : {}) };
}

export function normalizeDetailedGrade(
  row: RecordData,
  subjectId: string | number,
  subject?: GradeSubject,
  badge?: GradeEntry,
) {
  const displayValue = text(
    row.TanuloErtekelesText ?? row.ErtekelesOsztalyzatId_DNAME ?? row.ErtekelesSzoveg,
  );
  return parsedData({
    source: row,
    id: text(row.ID),
    subjectId: Number(subjectId),
    subject: subject?.TantargyNev ?? '',
    period: badge?.period ?? '',
    value:
      badge?.value ??
      (/^-?\d+(?:[.,]\d+)?$/.test(displayValue)
        ? Number(displayValue.replace(',', '.'))
        : plainText(displayValue)),
    displayValue: plainText(displayValue),
    date: normalizeDate(text(row.Datum)),
    teacher: text(row.ErtekeloNyomtatasiNev),
    topic: plainText(row.ErtekelesTema),
    mode: text(row.ErtekelesModId_DNAME),
    weightPercent: typeof row.Suly === 'number' ? row.Suly : null,
    recordedAt: normalizeTimestamp(row.RogzitesDatum),
    updatedAt: normalizeTimestamp(row.UtolsoMentesDatum),
    percentage: typeof row.ErtekelesSzazalek === 'number' ? row.ErtekelesSzazalek : null,
    type: nullableText(row.TipusId_DNAME),
    typeId: nullableText(row.TipusId),
    lessonId: nullableText(row.TanoraId),
    deleted: row.Torolt_BOOL === true,
  });
}

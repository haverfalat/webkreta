import type { RecordData, TimetableEntry, TimetableEvent } from '../types/index.js';
import { normalizeTimestamp } from '../utils/dates.js';
import { parsedData, plainText } from '../utils/html.js';
import { nullableText, text } from '../utils/records.js';

export function titleLines(title: string | undefined): string[] {
  return plainText(title)
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function normalizeTimetable(
  event: TimetableEvent,
  lines = titleLines(event.title),
): TimetableEntry {
  return parsedData({
    source: event,
    id: text(event.id),
    start: normalizeTimestamp(event.start),
    end: normalizeTimestamp(event.end),
    subject: text(event.Tantargy ?? lines[0]),
    teacher: nullableText(event.TanarNev ?? lines[1]),
    room: nullableText(event.TeremNev ?? (lines.length >= 3 ? lines[lines.length - 1] : null)),
    title: plainText(event.title),
    topic: plainText(event.Tema),
    lessonNumber: typeof event.hanyadikora === 'number' ? event.hanyadikora : null,
    typeId: event.oraType ?? null,
    cancelled: isCancelled(event),
    substitution: isSubstitution(event),
    hasHomework: event.hasHaziFeladat === true,
    hasAssessment: event.hasBejelentettSzamonkeres === true,
    assessmentIds: Array.isArray(event.BejelentettSzamonkeresIdList)
      ? event.BejelentettSzamonkeresIdList.map(text)
      : [],
    assessmentDescription: plainText(event.BejelentettSzamonkeresContent),
    homeworkCompleted: event.IsHaziFeladatKesz === true,
    homeworkOverdue: event.IsHaziFeladatLejart === true,
    allDay: event.allDay === true,
    online: event.OnlineOra === true,
    digital: event.IsDigitalisOra === true,
    deleted: event.Torolt === true,
    digitalDevice: nullableText(event.DigitalisEszkozTipus),
    digitalPlatform: nullableText(event.DigitalisPlatformTipus),
    digitalSupportTools: Array.isArray(event.DigitalisTamogatoEszkozTipusList)
      ? event.DigitalisTamogatoEszkozTipusList.map(text)
      : [],
    subjectCategory: nullableText(event.TantargyKategoria),
    subjectCategoryId: nullableText(event.TantargyKategoriaId),
    bellScheduleId: nullableText(event.CsengetesiRendId),
    substitutionId: nullableText(event.helyettesitesId),
    substituteTeacherId: nullableText(event.helyettesitoId),
  });
}

export function normalizeWeek(row: RecordData) {
  return parsedData({
    source: row,
    id: String(row.Value ?? ''),
    name: String(row.Text ?? ''),
    selected: row.IsSelected === true,
    group: typeof row.GroupName === 'string' ? row.GroupName : null,
  });
}

export function isSubstitution(event: TimetableEvent): boolean {
  return event.helyettesitesId != null || event.helyettesitoId != null;
}
export function isCancelled(event: TimetableEvent): boolean {
  return event.isElmaradt === true;
}

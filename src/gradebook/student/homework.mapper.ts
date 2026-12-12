import type { Homework, HomeworkEntry } from '../../types/index.js';
import { normalizeDate, normalizeTimestamp } from '../../utils/dates.js';
import { parsedData, plainText } from '../../utils/html.js';
import { nullableText, text } from '../../utils/records.js';

export function normalizeHomework(record: Homework): HomeworkEntry {
  return parsedData({
    source: record,
    id: record.HaziFeladatId ?? record.ID,
    subjectId: record.TantargyId,
    subject: record.TantargyNev,
    teacher: record.HelyettesitoNev ?? record.TanarNeve,
    description: plainText(record.HaziFeladatSzoveg),
    assignedDate: normalizeDate(record.HaziFeladatRogzitesDatuma),
    dueDate: normalizeDate(record.HaziFeladatHatarido),
    completed: record.MegoldottHF_BOOL,
    eventId: nullableText(record.EventId),
    lessonId: nullableText(record.TanitasiOraId),
    lessonDate: normalizeDate(text(record.OraDatuma)),
    lessonNumber: typeof record.Oraszam === 'number' ? record.Oraszam : null,
    groupId: nullableText(record.OsztalyCsoportId),
    group: text(record.OsztalyCsoport),
    recordedAt: normalizeTimestamp(record.HaziFeladatTenylegesRogzitesDatuma),
    visibleAt: normalizeTimestamp(record.LathatosagIdopont),
    submissionTypeId: nullableText(record.HfBeadandoTipusId),
    attachmentPolicyId: nullableText(record.HaziFeladatCsatolasEngedelyezesTipusId),
  });
}

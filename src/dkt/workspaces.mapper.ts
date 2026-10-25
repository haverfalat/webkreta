import type { RecordData } from '../types/index.js';
import { normalizeTimestamp } from '../utils/dates.js';
import { parsedData, plainText } from '../utils/html.js';
import { nullableText, text } from '../utils/records.js';

export function normalizeWorkspace(row: RecordData) {
  return parsedData({
    source: row,
    id: text(
      row.id ??
        row.uzenoFalId ??
        `${row.alkalmazottId}:${row.tantargyId}:${row.csoportId ?? row.osztalyId}`,
    ),
    subject: text(row.tantargyNev),
    subjectId: text(row.tantargyId),
    teacher: text(row.alkalmazottNev),
    teacherId: text(row.alkalmazottId),
    group: text(row.osztalyCsoportNev),
    groupId: nullableText(row.csoportId),
    classId: nullableText(row.osztalyId),
    boardId: nullableText(row.uzenoFalId),
    type: text(row.tipusNev),
  });
}

export function normalizeConsultation(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.id),
    title: text(row.cim ?? row.nev),
    teacher: text(row.alkalmazottNev),
    startsAt: normalizeTimestamp(row.kezdet ?? row.kezdesIdopont),
    endsAt: normalizeTimestamp(row.veg ?? row.befejezesIdopont),
    description: plainText(row.leiras),
  });
}

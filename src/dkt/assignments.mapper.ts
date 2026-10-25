import type { DktAssignment, DktTodoKind, RecordData } from '../types/index.js';
import { normalizeDate, normalizeTimestamp } from '../utils/dates.js';
import { parsedData, plainText } from '../utils/html.js';
import { nullableText, text } from '../utils/records.js';

export function normalizeAssignment(
  row: RecordData,
  kind: 'homework' | 'classwork',
): DktAssignment {
  return parsedData({
    source: row,
    id: text(row.id),
    kind,
    title: text(row.cim ?? row.nev),
    description: plainText(row.szoveg ?? row.leiras),
    subject: text(row.tantargyNev ?? row.tantargyKategoriaNev),
    teacher: text(row.helyettesitoAlkalmazottNev ?? row.alkalmazottNev),
    group: text(row.osztalyCsoportNev ?? row.celCsoportNev),
    assignedAt: normalizeTimestamp(row.rogzitesIdopontja ?? row.letrehozasIdeje),
    dueAt: normalizeTimestamp(row.beadasHatarido),
    status: text(row.tanuloBeadasStatuszNev),
    statusId: typeof row.tanuloBeadasStatuszId === 'number' ? row.tanuloBeadasStatuszId : null,
    completed: row.kesz === true,
    subjectId: nullableText(row.tantargyId),
    teacherId: nullableText(row.helyettesitoAlkalmazottId ?? row.alkalmazottId),
    groupId: nullableText(row.csoportId ?? row.osztalyId),
    boardId: nullableText(row.munkaTerUzenoFalId),
    visibleAt: normalizeTimestamp(row.lathatosagIdopontja),
    updatedAt: normalizeTimestamp(row.utolsoModositasIdeje),
    lesson: {
      id: nullableText(row.tanitasiOraId),
      date: normalizeDate(row.oraDatum),
      number: typeof row.oraszam === 'number' ? row.oraszam : null,
      topic: plainText(row.oraTema),
      cancelled: row.isElmaradtOra === true,
    },
    submissionTypeId: nullableText(row.beadandoTipusId),
    submissionType: nullableText(row.beadandoTipusNev),
    attachmentPolicyId: nullableText(row.csatolasEngedelyezesTipusId),
    attachmentPolicy: nullableText(row.csatolasEngedelyezesTipusNev),
    evaluation: {
      id: nullableText(row.tanuloErtekelesId),
      typeId: nullableText(row.tanuloErtekelesTipusId),
      type: nullableText(row.tanuloErtekelesTipusNev),
      gradeId: nullableText(row.tanuloErtekelesOsztalyzatId),
      grade: nullableText(row.tanuloErtekelesOsztalyzatNev),
      percent: typeof row.tanuloErtekelesSzazalek === 'number' ? row.tanuloErtekelesSzazalek : null,
      text: nullableText(row.tanuloErtekelesSzoveg),
    },
  });
}

export function normalizeLanguageAssignment(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.id),
    title: text(row.cim ?? row.nev),
    description: plainText(row.szoveg ?? row.leiras),
    dueAt: normalizeTimestamp(row.beadasHatarido),
    status: text(row.tanuloBeadasStatuszNev),
  });
}

export function normalizeElearningAssignment(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.id),
    title: text(row.cim ?? row.nev),
    subject: text(row.tantargyNev),
    description: plainText(row.leiras),
    dueAt: normalizeTimestamp(row.beadasHatarido),
  });
}

export function normalizeTodo(row: RecordData, kind: DktTodoKind) {
  return parsedData({
    source: row,
    assignmentId: text(row.feladatId ?? row.id),
    kind,
    dueAt: normalizeTimestamp(row.beadasHatarido),
    statusId: typeof row.tanuloBeadasStatuszId === 'number' ? row.tanuloBeadasStatuszId : null,
  });
}

import type { RecordData } from '../types/index.js';
import { parsedData } from '../utils/html.js';
import { nullableText, records, text } from '../utils/records.js';

export function normalizeTeacher(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.alkalmazottId),
    institutionId: nullableText(row.intezmenyId),
    schoolYearId: nullableText(row.tanevId),
    teacherGuid: nullableText(row.alkalmazottGuid),
    avatarUrl: nullableText(row.alkalmazottAvatarEleres),
    avatarTypeId:
      typeof row.alkalmazottAvatarTipusId === 'number' ? row.alkalmazottAvatarTipusId : null,
    subjects: records(row.tanitottTantargyak ?? []).map((subject) => ({
      source: subject,
      id: text(subject.tantargyId),
      name: text(subject.tantargyNev),
      categoryId: nullableText(subject.tantargyKategoriaId),
      category: text(subject.tantargyKategoriaNev),
      groupId: nullableText(subject.csoportId),
      group: text(subject.osztalyCsoportNev),
      classId: nullableText(subject.osztalyId),
      className: text(subject.osztalyNev),
      workspaceType: text(subject.munkaTerTipusNev),
    })),
    name: text(row.alkalmazottNev),
    boardId: nullableText(row.alkalmazottUzenoFalId),
    announcementBoardId: nullableText(row.alkalmazottHirdetoFalId),
  });
}

export function normalizeTeacherBoard(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.id),
    name: text(row.nev),
    institutionGuid: nullableText(row.intezmenyGuid),
    teacherId: nullableText(row.alkalmazottId),
    teacherGuid: nullableText(row.alkalmazottGuid),
    teacher: text(row.alkalmazottNev),
    typeId: nullableText(row.tipusId),
    type: text(row.tipusNev),
  });
}

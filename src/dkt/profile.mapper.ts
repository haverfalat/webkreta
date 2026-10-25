import type { RecordData } from '../types/index.js';
import { normalizeDate } from '../utils/dates.js';
import { parsedData } from '../utils/html.js';
import { nullableText, text } from '../utils/records.js';

export function normalizeStudent(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.id),
    name: text(row.nev),
    email: nullableText(row.emailCim),
    educationId: text(row.oktatasiAzonosito),
    className: text(row.osztalyNev),
    institutionId: text(row.intezmenyId),
    schoolYearId: text(row.tanevId),
    birthDate: normalizeDate(row.szuletesiIdo),
    birthPlace: nullableText(row.szuletesiHely),
    motherName: nullableText(row.anyjaNeve),
    kretaUserId: nullableText(row.kretaFelhasznaloId),
    institutionCode: nullableText(row.intezmenyAzonosito),
    institutionEducationCode: nullableText(row.intezmenyOMKod),
    schoolCodes: Array.isArray(row.kirKodok) ? row.kirKodok.map(text) : [],
    userType: nullableText(row.tipus),
    roles: Array.isArray(row.szerepkorok) ? row.szerepkorok.map(text) : [],
  });
}

export function normalizeFeatures(flags: RecordData) {
  const names = {
    workspaces: 'module.munkater',
    homework: 'module.hazi_feladat',
    classwork: 'module.orai_feladat',
    languageAssignments: 'module.nyelvi_feladat',
    elearning: 'module.elearning_feladat',
    materials: 'module.tananyagtar',
    consultations: 'module.online_konzultacio',
    todos: 'module.teendok',
    newsfeed: 'module.uzenofal',
    privateMessages: 'module.uzenofal.privat',
    quizzes: 'module.tudaskviz',
  };
  return parsedData({
    ...(Object.fromEntries(
      Object.entries(names).map(([name, key]) => [name, flags[key] === true]),
    ) as Record<keyof typeof names, boolean>),
    source: flags,
    archivedWorkspaces: flags['module.munkater.inaktiv'] === true,
    calculatedWorkspaces: flags['module.munkater.kalkulalt'] === true,
    globalMaterials: flags['module.tananyagtar.globalis'] === true,
    institutionMaterials: flags['module.tananyagtar.intezmenyi'] === true,
    personalMaterials: flags['module.tananyagtar.sajat'] === true,
    defaultTimetableView: nullableText(flags['module.orarend.nezet.default']),
    defaultMaterialScope: nullableText(flags['module.tananyagtar.default']),
  });
}

import type { DktMaterial, RecordData } from '../types/index.js';
import { normalizeTimestamp } from '../utils/dates.js';
import { parsedData, plainText } from '../utils/html.js';
import { nullableText, records, text } from '../utils/records.js';

export function normalizeMaterial(row: RecordData, scope: DktMaterial['scope']) {
  return parsedData({
    source: row,
    id: text(row.id),
    scope,
    title: text(row.cim),
    description: plainText(row.leiras),
    author: text(row.szerzo),
    topic: nullableText(row.tema),
    topicGroup: nullableText(row.temakor),
    genre: nullableText(row.mufaj),
    year: typeof row.keszitesEv === 'number' ? row.keszitesEv : null,
    url: nullableText(row.link),
    fileUrl: nullableText(row.fajlLink),
    license: nullableText(row.licensz),
    favorite: row.isKedvenc === true,
    categories: records(row.tantargyKategoriak ?? []).map((category) => ({
      source: category,
      id: text(category.id),
      name: text(category.nev),
    })),
    grades: records(row.evfolyamok ?? []).map((grade) => ({
      source: grade,
      id: text(grade.id),
      name: text(grade.nev),
    })),
    files: records(row.fajlok ?? []).map((file) => ({
      source: file,
      id: text(file.id),
      name: text(file.nev ?? file.fajlNev),
      extension: text(file.kiterjesztes),
      size: typeof file.fajlMeretByte === 'number' ? file.fajlMeretByte : null,
      uploadedAt: normalizeTimestamp(file.feltoltesDatum),
      guid: nullableText(file.fajlGuid),
    })),
  });
}

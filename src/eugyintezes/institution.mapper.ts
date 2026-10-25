import type { RecordData } from '../types/index.js';
import { normalizeTimestamp } from '../utils/dates.js';
import { parsedData, plainText } from '../utils/html.js';
import { nullableText, records, text } from '../utils/records.js';

export function normalizeNotice(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.azonosito),
    title: text(row.cim ?? row.megnevezes),
    body: plainText(row.szoveg ?? row.uzenet),
    from: normalizeTimestamp(row.kezdet),
    until: normalizeTimestamp(row.veg),
  });
}

export function normalizeInstitution(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.azonosito),
    name: text(row.nev),
    educationCode: text(row.omAzonosito),
    email: nullableText(row.ertesitesiEmailCim),
    address: nullableText(row.intezmenyCim),
    kretaId: nullableText(row.kretaIntezmenyAzonosito),
    district: nullableText(row.tankeruletNeve),
    divisions: row.tagozatLista ?? [],
    primarySchool: row.isAltalanos === true,
    secondarySchool: row.isKozepfoku === true,
    messagingAvailable: row.IsUzenetKezelesElerheto === true,
  });
}

export function normalizeCapabilities(modules: string[], permissions: unknown) {
  return parsedData({
    source: { modules, permissions },
    modules,
    permissions: records(permissions).map((row) => ({
      source: row,
      name:
        typeof row.funkcio === 'object' && row.funkcio !== null
          ? text((row.funkcio as RecordData).kod ?? (row.funkcio as RecordData).nev)
          : text(row.funkcio),
      allowed: row.vanJogosultsag === true,
    })),
  });
}

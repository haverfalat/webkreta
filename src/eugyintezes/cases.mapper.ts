import type { CaseSummary, RecordData } from '../types/index.js';
import { normalizeTimestamp } from '../utils/dates.js';
import { parsedData } from '../utils/html.js';
import { text } from '../utils/records.js';

export function normalizeFee(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.azonosito),
    title: text(row.megnevezes ?? row.eloirasTipusNev),
    amount: typeof row.osszeg === 'number' ? row.osszeg : null,
    dueAt: normalizeTimestamp(row.fizetesiHatarido),
    status: text((row.statusz as RecordData | undefined)?.nev),
    paid: typeof row.isBefizetve === 'boolean' ? row.isBefizetve : null,
  });
}

export function normalizeCase(row: RecordData): CaseSummary {
  return parsedData({
    source: row,
    id: text(row.azonosito),
    title: text(row.megnevezes ?? row.targy ?? row.ugyTipusNev),
    type: text((row.ugyTipus as RecordData | undefined)?.nev ?? row.ugyTipusNev),
    status: text((row.statusz as RecordData | undefined)?.nev ?? row.statuszNev),
    createdAt: normalizeTimestamp(row.letrehozasDatum ?? row.bekuldesDatum),
    updatedAt: normalizeTimestamp(row.modositasDatum),
  });
}

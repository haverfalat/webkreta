import type { RecordData } from '../../types/index.js';
import { normalizeDate, normalizeTimestamp } from '../../utils/dates.js';
import { parsedData, plainText } from '../../utils/html.js';
import { text } from '../../utils/records.js';

export function normalizeAbsence(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.ID),
    date: normalizeDate(text(row.MulasztasDatum)),
    recordedAt: normalizeTimestamp(row.RogzitesDatum),
    lessonNumber: row.Oraszam ?? null,
    subject: text(row.Targy),
    topic: plainText(row.Tema),
    type: text(row.MulasztasTipus_DNAME),
    justified: row.Igazolt_BOOL === true,
    justification: text(row.IgazolasTipus_DNAME),
  });
}
export function normalizeCertificate(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.ID),
    startDate: normalizeDate(text(row.Kezdete)),
    endDate: normalizeDate(text(row.Vege)),
    type: text(row.IgazolasTipusa_DNAME),
    note: plainText(row.Megjegyzes),
  });
}
export function normalizeAssessment(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.ID),
    date: normalizeDate(text(row.SzamonkeresDatuma)),
    lessonNumber: row.Oraszam ?? null,
    subject: text(row.TargyNev),
    teacher: text(row.TanarNev),
    className: text(row.OsztalyNev),
    type: text(row.ErtekelesModNev),
    title: plainText(row.SzamonkeresMegnevezes),
    announcedAt: normalizeTimestamp(row.BejelentesDatuma),
  });
}
export function normalizeCommunityService(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.ID),
    startDate: normalizeDate(text(row.IntervallumKezdete)),
    endDate: normalizeDate(text(row.IntervallumVege)),
    location: text(row.TeljesitesiHelye),
    hours: typeof row.Oraszam === 'number' ? row.Oraszam : null,
    type: text(row.KozossegiSzolgalatTipusa_DNAME),
    note: plainText(row.Megjegyzes),
    recordedAt: normalizeTimestamp(row.RogzitesDatuma),
  });
}
export function normalizeProgram(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.ID),
    name: text(row.EloadasNev ?? row.ProgramNeve),
    date: normalizeDate(text(row.Datum)),
    startsAt: normalizeTimestamp(row.EloadasKezdete),
    endsAt: normalizeTimestamp(row.EloadasVege),
    location: text(row.Helyszin),
    organizer: text(row.SzervezetNev),
    description: plainText(row.Leiras),
    guardianApproved: typeof row.GondviseloElfogadas === 'boolean' ? row.GondviseloElfogadas : null,
    attended: typeof row.Megjelent === 'boolean' ? row.Megjelent : null,
  });
}

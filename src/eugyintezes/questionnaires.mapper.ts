import type { RecordData } from '../types/index.js';
import { normalizeTimestamp } from '../utils/dates.js';
import { parsedData, plainText } from '../utils/html.js';
import { nullableText, records, text } from '../utils/records.js';

export function normalizeQuestionnaireSummary(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.azonosito),
    title: text(row.megnevezes),
    dueAt: normalizeTimestamp(row.kitoltesiHataridoDatum),
    answeredAt: normalizeTimestamp(row.visszajelzesIdopontjaDatum),
    status: text((row.statusz as RecordData | undefined)?.nev),
    responseStatus: text((row.visszajelzesStatusz as RecordData | undefined)?.nev),
    owner: text((row.felelos as RecordData | undefined)?.nev),
    ownerDetails: row.felelos ?? null,
    statusDetails: row.statusz ?? null,
    responseStatusDetails: row.visszajelzesStatusz ?? null,
    respondent: nullableText(row.visszajelzesKitoltoNev),
    respondentTitle: nullableText(row.visszajelzesKitoltoTitulus),
  });
}

export function normalizeQuestionnaire(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.azonosito),
    title: text(row.megnevezes),
    description: plainText(row.kiseroSzoveg),
    dueAt: normalizeTimestamp(row.kitoltesiHataridoDatum),
    createdAt: normalizeTimestamp(row.letrehozvaDatum),
    status: text((row.statusz as RecordData | undefined)?.nev),
    transferable: row.isAtruhazhato === true,
    statusDetails: row.statusz ?? null,
    form: json(row.urlapDefinicio),
    responses: records(row.visszajelzesLista ?? []).map((answer) => ({
      source: answer,
      id: text(answer.azonosito),
      answeredAt: normalizeTimestamp(answer.visszajelzesIdopontjaDatum),
      answers: json(answer.urlapValasz),
      respondent: nullableText(answer.kitoltoNev),
      respondentTitle: nullableText(answer.kitoltoTitulus),
      educationId: nullableText(answer.kitoltoOktatasiAzonosito),
      className: nullableText(answer.kitoltoOsztalyCsoport),
      recipient: answer.cimzett ?? null,
    })),
  });
}

function json(value: unknown) {
  if (typeof value !== 'string') return value ?? null;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    throw new TypeError('Invalid questionnaire JSON returned by e-ügyintézés');
  }
}

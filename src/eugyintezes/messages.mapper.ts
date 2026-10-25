import type { MessageSummary, RecordData } from '../types/index.js';
import { normalizeTimestamp } from '../utils/dates.js';
import { parsedData, plainText } from '../utils/html.js';
import { nullableText, record, records, text } from '../utils/records.js';

export function normalizeMessageSummary(row: RecordData): MessageSummary {
  return parsedData({
    source: row,
    id: text(row.azonosito),
    messageId: text(row.uzenetAzonosito),
    subject: text(row.uzenetTargy),
    sender: text(row.uzenetFeladoNev),
    senderTitle: text(row.uzenetFeladoTitulus),
    sentAt: normalizeTimestamp(row.uzenetKuldesDatum),
    read: row.isElolvasva === true,
    hasAttachments: row.hasCsatolmany === true,
  });
}

export function normalizeMessage(row: RecordData) {
  const msg = record(row.uzenet);
  const attachments = records(msg.csatolmanyok ?? []).map((file) =>
    parsedData({
      source: file,
      id: text(file.azonosito),
      filename: text(file.fajlNev),
    }),
  );
  return parsedData({
    source: row,
    id: text(row.azonosito),
    messageId: text(msg.azonosito),
    subject: text(msg.targy),
    sender: text(msg.feladoNev),
    senderTitle: text(msg.feladoTitulus),
    sentAt: normalizeTimestamp(msg.kuldesDatum),
    read: row.isElolvasva === true,
    deleted: row.isToroltElem === true,
    type: nullableText((row.tipus as RecordData | undefined)?.nev),
    status: nullableText((msg.statusz as RecordData | undefined)?.nev),
    recipientsHidden: msg.isCimzettekElrejtve === true,
    hasAttachments: attachments.length > 0,
    body: plainText(msg.szoveg),
    recipients: records(msg.cimzettLista ?? []).map((to) => ({
      source: to,
      id: text(to.azonosito),
      name: text(to.nev),
      type: text((to.tipus as RecordData | undefined)?.nev),
      kretaId: nullableText(to.kretaAzonosito),
      typeDetails: to.tipus ?? null,
    })),
    attachments,
  });
}

export function normalizeUnreadCount(value: unknown) {
  if (typeof value === 'number') return value;
  const row = record(value);
  const count = row.olvasatlanokSzama ?? row.darabszam ?? row.count;
  if (typeof count !== 'number') throw new TypeError('Unexpected unread-count response');
  return count;
}

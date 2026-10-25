import type { BoardMessage, RecordData } from '../types/index.js';
import { normalizeTimestamp } from '../utils/dates.js';
import { parsedData, plainText } from '../utils/html.js';
import { records, text } from '../utils/records.js';

export function normalizeConversation(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.uzenoFalId ?? row.id),
    teacherId: text(row.alkalmazottId),
    teacher: text(row.alkalmazottNev),
    unreadCount: unreadMessages(row.ujUzenetek),
    unreadMessages: Array.isArray(row.ujUzenetek) ? row.ujUzenetek : [],
    lastMessage: plainText(row.utolsoUzenetSzoveg),
    updatedAt: normalizeTimestamp(row.utolsoModositasIdeje),
  });
}

export function normalizeNotification(row: RecordData) {
  return parsedData({
    source: row,
    boardId: text(row.uzenoFalId),
    unreadCount: unreadMessages(row.ujUzenetek),
    unreadMessages: Array.isArray(row.ujUzenetek) ? row.ujUzenetek : [],
  });
}

export function normalizeBoardMessage(row: RecordData): BoardMessage {
  return parsedData({
    source: row,
    id: text(row.id),
    author: text(row.alkalmazottNev ?? row.tanuloNev ?? row.feladoNev),
    body: plainText(
      typeof row.uzenet === 'object' && row.uzenet !== null
        ? (row.uzenet as RecordData).szoveg
        : (row.szoveg ?? row.uzenet),
    ),
    createdAt: normalizeTimestamp(row.rogzitesIdopontja ?? row.letrehozasIdeje),
    attachments: records(row.fajlok ?? []).map((file) => ({
      source: file,
      id: text(file.id),
      name: text(file.fajlNev ?? file.nev),
    })),
  });
}

export function unreadMessages(value: unknown): number {
  if (Array.isArray(value)) return value.length;
  return typeof value === 'number' ? value : 0;
}

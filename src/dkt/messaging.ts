import type { BoardMessage, BoardMessageOptions, DktRequest, ListOptions } from '../types/index.js';
import { limit, newestFirst, uniqueBy, validateLimit } from '../utils/collections.js';
import { records, text } from '../utils/records.js';
import { endpoints } from './endpoints.js';
import {
  normalizeBoardMessage,
  normalizeConversation,
  normalizeNotification,
} from './messaging.mapper.js';
import { teacherBoard, teachers } from './teachers.js';

export async function conversations(request: DktRequest, options: ListOptions = {}) {
  return limit(records(await request(endpoints.conversations)).map(normalizeConversation), options);
}

export async function notifications(request: DktRequest) {
  return records(await request(endpoints.notifications)).map(normalizeNotification);
}

export async function history(
  request: DktRequest,
  path: string,
  options: BoardMessageOptions = {},
): Promise<BoardMessage[]> {
  const count = options.limit ?? 50;
  validateLimit(count);
  let before = options.before ?? new Date().toISOString();
  if (!Number.isFinite(Date.parse(before))) throw new TypeError('before must be an ISO timestamp');
  const found = new Map<string, BoardMessage>();
  for (let page = 0; found.size < count && page < 1000; page++) {
    const rows = records(await request(path, undefined, before)).map(normalizeBoardMessage);
    const size = found.size;
    for (const row of rows) found.set(row.id, row);
    const oldest = rows
      .map((row) => row.createdAt)
      .filter((value): value is string => value !== null)
      .sort()[0];
    if (rows.length === 0 || size === found.size || !oldest || oldest >= before) break;
    before = oldest;
  }
  return newestFirst([...found.values()], (row) => row.createdAt).slice(0, count);
}

export async function conversationMessages(
  request: DktRequest,
  boardId: string | number,
  options: BoardMessageOptions = {},
) {
  return history(request, endpoints.conversationMessages(boardId), options);
}

export async function workspaceMessages(
  request: DktRequest,
  boardId: string | number,
  options: BoardMessageOptions = {},
) {
  return history(request, endpoints.workspaceMessages(boardId), options);
}

export async function newsfeed(
  request: DktRequest,
  options: BoardMessageOptions & { teacherId?: string | number } = {},
) {
  const people =
    options.teacherId === undefined
      ? await teachers(request)
      : [{ id: text(options.teacherId), name: '', boardId: null, announcementBoardId: null }];
  const result: BoardMessage[] = [];
  for (const teacher of people) {
    let board = teacher.boardId;
    if (!board) {
      board = (await teacherBoard(request, teacher.id)).id;
    }
    result.push(...(await history(request, endpoints.teacherMessages(teacher.id, board), options)));
  }
  return limit(
    newestFirst(
      uniqueBy(result, (row) => row.id),
      (row) => row.createdAt,
    ),
    { limit: options.limit ?? 50 },
  );
}

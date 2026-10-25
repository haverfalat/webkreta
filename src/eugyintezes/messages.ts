import type {
  EugyDownload,
  EugyRequest,
  Message,
  MessageOptions,
  MessageSummary,
} from '../types/index.js';
import { limit, newestFirst } from '../utils/collections.js';
import { record, records } from '../utils/records.js';
import { endpoints } from './endpoints.js';
import {
  normalizeMessage,
  normalizeMessageSummary,
  normalizeUnreadCount,
} from './messages.mapper.js';

export async function messages(
  request: EugyRequest,
  options: MessageOptions = {},
): Promise<MessageSummary[]> {
  const folder = endpoints.messages[options.folder ?? 'inbox'];
  if (!folder) throw new TypeError('folder must be inbox, sent, or trash');
  let result = records(await request(folder)).map(normalizeMessageSummary);
  if (options.unreadOnly) result = result.filter((row) => !row.read);

  return limit(
    newestFirst(result, (row) => row.sentAt),
    options,
  );
}

export async function message(request: EugyRequest, messageId: string | number): Promise<Message> {
  return normalizeMessage(record(await request(endpoints.message(messageId))));
}

export async function unreadCount(request: EugyRequest): Promise<number> {
  return normalizeUnreadCount(await request(endpoints.unreadCount));
}

export async function attachment(download: EugyDownload, attachmentId: string | number) {
  return download(endpoints.attachment(attachmentId));
}

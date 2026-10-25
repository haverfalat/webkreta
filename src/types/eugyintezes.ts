import type { ApiSource, ListOptions } from './common.js';
import type { Download } from './files.js';
import type { Query } from './http.js';

export type MessageFolder = 'inbox' | 'sent' | 'trash';
export interface MessageOptions extends ListOptions {
  folder?: MessageFolder;
  unreadOnly?: boolean;
}
export interface MessageSummary extends ApiSource {
  id: string;
  messageId: string;
  subject: string;
  sender: string;
  senderTitle: string;
  sentAt: string | null;
  read: boolean;
  hasAttachments: boolean;
}
export interface Message extends MessageSummary {
  deleted: boolean;
  type: string | null;
  status: string | null;
  recipientsHidden: boolean;
  body: string;
  recipients: (ApiSource & {
    id: string;
    name: string;
    type: string;
    kretaId: string | null;
    typeDetails: unknown;
  })[];
  attachments: (ApiSource & { id: string; filename: string })[];
}
export interface DataRequestSummary extends ApiSource {
  id: string;
  title: string;
  dueAt: string | null;
  answeredAt: string | null;
  status: string;
  responseStatus: string;
  owner: string;
  ownerDetails: unknown;
  statusDetails: unknown;
  responseStatusDetails: unknown;
  respondent: string | null;
  respondentTitle: string | null;
}
export interface CaseSummary extends ApiSource {
  id: string;
  title: string;
  type: string;
  status: string;
  createdAt: string | null;
  updatedAt: string | null;
}

export type EugyRequest = <T = unknown>(path: string, query?: Query) => Promise<T>;
export type EugyDownload = (path: string) => Promise<Download>;

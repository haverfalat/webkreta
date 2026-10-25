import type { ApiSource, ListOptions } from './common.js';
import type { Query } from './http.js';

export interface DktAssignment extends ApiSource {
  id: string;
  kind: 'homework' | 'classwork';
  title: string;
  description: string;
  subject: string;
  teacher: string;
  group: string;
  assignedAt: string | null;
  dueAt: string | null;
  status: string;
  statusId: number | null;
  completed: boolean;
  subjectId: string | null;
  teacherId: string | null;
  groupId: string | null;
  boardId: string | null;
  visibleAt: string | null;
  updatedAt: string | null;
  lesson: {
    id: string | null;
    date: string | null;
    number: number | null;
    topic: string;
    cancelled: boolean;
  };
  submissionTypeId: string | null;
  submissionType: string | null;
  attachmentPolicyId: string | null;
  attachmentPolicy: string | null;
  evaluation: {
    id: string | null;
    typeId: string | null;
    type: string | null;
    gradeId: string | null;
    grade: string | null;
    percent: number | null;
    text: string | null;
  };
}
export interface DktWorkspace extends ApiSource {
  id: string;
  subject: string;
  subjectId: string;
  teacher: string;
  teacherId: string;
  group: string;
  groupId: string | null;
  classId: string | null;
  boardId: string | null;
  type: string;
}
export interface DktAssignmentsOptions extends ListOptions {
  kind?: 'homework' | 'classwork' | 'all';
  subject?: string;
}
export interface DktWorkspaceOptions extends ListOptions {
  includeArchived?: boolean;
  includeCalculated?: boolean;
}
export interface DktMaterialsOptions extends ListOptions {
  scope?: 'institution' | 'global' | 'personal';
  search?: string;
}
export interface DktMaterial extends ApiSource {
  id: string;
  scope: 'institution' | 'global' | 'personal';
  title: string;
  description: string;
  author: string;
  topic: string | null;
  topicGroup: string | null;
  genre: string | null;
  year: number | null;
  url: string | null;
  fileUrl: string | null;
  license: string | null;
  favorite: boolean;
  categories: (ApiSource & { id: string; name: string })[];
  grades: (ApiSource & { id: string; name: string })[];
  files: (ApiSource & {
    id: string;
    name: string;
    extension: string;
    size: number | null;
    uploadedAt: string | null;
    guid: string | null;
  })[];
}

export interface BoardMessage extends ApiSource {
  id: string;
  author: string;
  body: string;
  createdAt: string | null;
  attachments: (ApiSource & { id: string; name: string })[];
}
export interface BoardMessageOptions extends ListOptions {
  before?: string;
}

export interface DktSession {
  accessToken: string;
  expiresAt: number;
  apiBase: string;
}
export interface DktConfig {
  apiUrl: string;
  idpClientId: string;
  idpScope: string;
  idpRedirectUri: string;
  authType?: string;
}

export type DktTodoKind = 'homework' | 'classwork' | 'language' | 'elearning';
export type DktRequest = <T = unknown>(path: string, query?: Query, body?: unknown) => Promise<T>;

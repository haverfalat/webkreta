import type { Transport } from '../types/index.js';
import * as assignments from './assignments.js';
import { createDktAuth } from './auth.js';
import * as files from './files.js';
import * as materials from './materials.js';
import * as messaging from './messaging.js';
import * as profile from './profile.js';
import { createDktRequest } from './request.js';
import * as teachers from './teachers.js';
import * as workspaces from './workspaces.js';

export function createDktClient(http: Transport) {
  const auth = createDktAuth(http);
  const request = createDktRequest(http, auth);
  const api = {
    board: teachers.teacherBoard.bind(null, request),
    teachers: teachers.teachers.bind(null, request),
    conversations: messaging.conversations.bind(null, request),
    notifications: messaging.notifications.bind(null, request),
    newsfeed: messaging.newsfeed.bind(null, request),
    conversationMessages: messaging.conversationMessages.bind(null, request),
    workspaceMessages: messaging.workspaceMessages.bind(null, request),
    me: profile.me.bind(null, request),
    features: profile.features.bind(null, request),
    assignments: assignments.assignments.bind(null, request),
    assignment: assignments.assignment.bind(null, request),
    homework: assignments.homework.bind(null, request),
    classwork: assignments.classwork.bind(null, request),
    languageAssignments: assignments.languageAssignments.bind(null, request),
    elearning: assignments.elearning.bind(null, request),
    todos: assignments.todos.bind(null, request),
    workspaces: workspaces.workspaces.bind(null, request),
    consultations: workspaces.consultations.bind(null, request),
    materials: Object.assign(materials.materials.bind(null, request), {
      list: materials.listMaterials.bind(null, request),
    }),
    assignmentFiles: files.assignmentFiles.bind(null, request),
    downloadMaterial: files.downloadMaterial.bind(null, http, request),
    downloadAssignmentFile: files.downloadAssignmentFile.bind(null, http, request),
  };
  return { api, reset: auth.reset, serialize: auth.serialize, restore: auth.restore };
}

import { id } from '../utils/records.js';

const assignments = {
  homework: '/intezmenyek/tanulok/hazifeladatok',
  classwork: '/intezmenyek/tanulok/oraifeladatok',
} as const;
const assignment = (assignmentId: string | number, kind: keyof typeof assignments = 'homework') =>
  `${assignments[kind]}/${id(assignmentId)}`;
export const endpoints = {
  auth: {
    discovery: '/.well-known/openid-configuration',
    configuration: '/assets/config/config.deploy.json',
    login: '/intezmenyek/bff/user-login',
    apiBase: '/intezmenyek/bff/url',
  },
  me: '/intezmenyek/felhasznalo/tanulo',
  features: '/intezmenyek/tanulok/beallitasok/modulok',
  workspaces: '/intezmenyek/munkaterek/tanulok',
  archivedWorkspaces: '/intezmenyek/munkaterek/toroltek/tanulok',
  calculatedWorkspaces: '/intezmenyek/munkaterek/kalkulaltak/tanulok',
  consultations: '/intezmenyek/tanulok/alkalmazottak/onlinekonzultaciok/list',
  assignments,
  assignment,
  languageAssignments: '/intezmenyek/tanulok/nyelvifeladatok/list',
  elearning: '/intezmenyek/tanulok/elearningfeladatok',
  todos: {
    homework: '/intezmenyek/tanulok/teendok/hazifeladatok',
    classwork: '/intezmenyek/tanulok/teendok/oraifeladatok',
    language: '/intezmenyek/tanulok/teendok/nyelvifeladatok',
    elearning: '/intezmenyek/tanulok/teendok/elearningfeladatok',
  },
  materials: '/intezmenyek/tanulok/tananyagok/kereses',
  globalMaterials: '/intezmenyek/tanulok/globaltananyagtar/tananyagok/kereses',
  assignmentFiles: (assignmentId: string | number, kind: keyof typeof assignments = 'homework') =>
    `${assignment(assignmentId, kind)}/fajlok`,
  assignmentFile: (
    assignmentId: string | number,
    fileId: string | number,
    kind: keyof typeof assignments = 'homework',
  ) => `${assignment(assignmentId, kind)}/fajlok/${id(fileId)}/url`,
  materialFile: (
    materialId: string | number,
    fileId: string | number,
    scope: 'institution' | 'global' | 'personal',
  ) =>
    `${scope === 'global' ? '/intezmenyek/tanulok/globaltananyagtar' : '/intezmenyek/tanulok'}/tananyagok/${id(materialId)}/fajlok/${id(fileId)}/url`,
  teachers: '/intezmenyek/tanulok/tanarok',
  conversations: '/intezmenyek/uzenofalak/privat/tanulok/alkalmazottak',
  notifications: '/intezmenyek/tanulok/teendok/uzenofalak/alkalmazott',
  teacherBoard: (teacherId: string | number) =>
    `/intezmenyek/alkalmazottak/${id(teacherId)}/uzenofal`,
  teacherMessages: (teacherId: string | number, boardId: string | number) =>
    `/intezmenyek/alkalmazottak/${id(teacherId)}/uzenofalak/${id(boardId)}/tanulok/uzenetek/regi`,
  conversationMessages: (boardId: string | number) =>
    `/intezmenyek/uzenofalak/${id(boardId)}/privat/tanulok/uzenetek/regi`,
  workspaceMessages: (boardId: string | number) =>
    `/intezmenyek/munkaterek/tanulok/uzenofalak/${id(boardId)}/uzenetek/regi`,
} as const;

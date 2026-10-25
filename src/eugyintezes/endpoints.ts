import { id } from '../utils/records.js';

export const endpoints = {
  base: '/api/v1',
  auth: { user: '/api/bff/user', login: '/api/bff/login', returnUrl: '/uzenetek' },
  modules: '/intezmenyek/sajat/modulok',
  permissions: '/intezmenyek/funkciojogosultsagok/sajat',
  institution: '/ugy/aktualisIntezmenyAdatok',
  settings: '/profil/sajat',
  notices: '/rendszeruzenetek',
  messages: {
    inbox: '/kommunikacio/postaladaelemek/beerkezett',
    sent: '/kommunikacio/postaladaelemek/elkuldott',
    trash: '/kommunikacio/postaladaelemek/torolt',
  },
  message: (messageId: string | number) => `/kommunikacio/postaladaelemek/${id(messageId)}`,
  unreadCount: '/kommunikacio/postaladaelemek/olvasatlanokszama',
  attachment: (attachmentId: string | number) =>
    `/api/v1/dokumentumok/uzenetek/${id(attachmentId)}`,
  dataRequests: '/kommunikacio/adatbekerok/kitolto',
  dataRequest: (requestId: string | number) =>
    `/kommunikacio/adatbekerok/visszajelzesek/${id(requestId)}`,
  requests: '/ugy/kerelmek',
  request: (caseId: string | number) => `/ugy/kerelmek/${id(caseId)}`,
  fees: '/penzugy/eloirasok/sajat',
} as const;

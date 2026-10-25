import type { Transport } from '../types/index.js';
import * as cases from './cases.js';
import * as institution from './institution.js';
import * as messages from './messages.js';
import * as profile from './profile.js';
import * as questionnaires from './questionnaires.js';
import { createEugyRequest } from './request.js';

export function createEugyClient(http: Transport) {
  const session = createEugyRequest(http);
  const api = {
    me: profile.me.bind(null, session.request),
    settings: profile.settings.bind(null, session.api),
    capabilities: institution.capabilities.bind(null, session.api),
    institution: institution.institution.bind(null, session.api),
    notices: institution.notices.bind(null, session.api),
    messages: messages.messages.bind(null, session.api),
    message: messages.message.bind(null, session.api),
    attachment: messages.attachment.bind(null, session.download),
    unreadCount: messages.unreadCount.bind(null, session.api),
    dataRequests: questionnaires.dataRequests.bind(null, session.api),
    dataRequest: questionnaires.dataRequest.bind(null, session.api),
    requests: cases.requests.bind(null, session.api),
    request: cases.requestDetails.bind(null, session.api),
    fees: cases.fees.bind(null, session.api),
  };
  return { api, reset: session.reset };
}

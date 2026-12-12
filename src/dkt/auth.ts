import { createAuthenticationError, isKretaError } from '../errors.js';
import type { DktSession, Transport } from '../types/index.js';
import { signInDkt } from './sign-in.js';

export function createDktAuth(http: Transport) {
  let session: DktSession | undefined;
  let pending: Promise<DktSession> | undefined;
  function get(): Promise<DktSession> {
    if (session && session.expiresAt > Date.now() + 5000) return Promise.resolve(session);
    if (!pending)
      pending = signInDkt(http)
        .then((value) => {
          session = value;
          return value;
        })
        .catch((error) => {
          if (isKretaError(error)) throw error;
          throw createAuthenticationError('DKT authentication exchange failed');
        })
        .finally(() => {
          pending = undefined;
        });
    return pending;
  }
  function reset() {
    session = undefined;
    pending = undefined;
  }
  function serialize() {
    return session;
  }
  function restore(value: unknown) {
    reset();
    if (
      value &&
      typeof value === 'object' &&
      'accessToken' in value &&
      typeof value.accessToken === 'string' &&
      'expiresAt' in value &&
      typeof value.expiresAt === 'number' &&
      'apiBase' in value &&
      typeof value.apiBase === 'string'
    ) {
      http.url(value.apiBase);
      session = value as DktSession;
    }
  }
  return { get, reset, serialize, restore };
}

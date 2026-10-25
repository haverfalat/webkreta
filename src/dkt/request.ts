import { isSessionExpiredError } from '../errors.js';
import type { Query, Transport } from '../types/index.js';
import type { createDktAuth } from './auth.js';

export function createDktRequest(http: Transport, auth: ReturnType<typeof createDktAuth>) {
  async function request<T>(path: string, query?: Query, body?: unknown): Promise<T> {
    async function run() {
      const session = await auth.get();
      return http.json<T>(session.apiBase + path, {
        headers: {
          ...(session.accessToken ? { Authorization: 'Bearer ' + session.accessToken } : {}),
          ...(path.includes('/globaltananyagtar/') || path.includes('/elearning/')
            ? { 'X-version': 'Dkt-1.0' }
            : path.includes('/tananyagok/')
              ? { 'X-version': '2.0' }
              : {}),
        },
        ...(query ? { query } : {}),
        ...(body !== undefined ? { json: body } : {}),
      });
    }
    try {
      return await run();
    } catch (error) {
      if (!isSessionExpiredError(error)) throw error;
      auth.reset();
      return run();
    }
  }
  return request;
}

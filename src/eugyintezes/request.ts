import { createSessionExpiredError, isSessionExpiredError } from '../errors.js';
import { readDownload } from '../http/download.js';
import { eugyOrigin as origin } from '../http/origins.js';
import type { Query, Transport } from '../types/index.js';
import { endpoints } from './endpoints.js';

const headers = { 'X-CSRF': '1' };

export function createEugyRequest(http: Transport) {
  let pending: Promise<void> | undefined;
  async function authenticate() {
    try {
      const current = await http.json<unknown>(origin + endpoints.auth.user, { headers });
      if (
        Array.isArray(current) &&
        current.some((claim) => claim && typeof claim === 'object' && 'type' in claim)
      )
        return;
    } catch (error) {
      if (!isSessionExpiredError(error)) throw error;
    }
    const result = await http.request(origin + endpoints.auth.login, {
      query: { returnUrl: endpoints.auth.returnUrl },
    });
    await result.response.body?.cancel();
    if (result.url.origin !== origin)
      throw createSessionExpiredError('e-ügyintézés requires a current login; call client.login()');
    const authenticated = await http.json<unknown>(origin + endpoints.auth.user, { headers });
    if (!Array.isArray(authenticated) || authenticated.length === 0)
      throw createSessionExpiredError(
        'e-ügyintézés sign-in did not establish a session; call client.login()',
      );
  }
  async function ensure() {
    if (!pending)
      pending = authenticate().catch((error) => {
        pending = undefined;
        throw error;
      });
    await pending;
  }
  function reset() {
    pending = undefined;
  }
  async function request<T>(path: string, query?: Query): Promise<T> {
    async function run() {
      await ensure();
      return http.json<T>(origin + path, { headers, ...(query ? { query } : {}) });
    }
    try {
      return await run();
    } catch (error) {
      if (!isSessionExpiredError(error)) throw error;
      reset();
      return run();
    }
  }
  function api<T>(path: string, query?: Query) {
    return request<T>(endpoints.base + path, query);
  }
  async function download(path: string) {
    await ensure();
    const result = await http.request(origin + path, { headers });
    return readDownload(result.response, path);
  }
  return { api, request, download, reset };
}

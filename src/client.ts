import { chmod, readFile, writeFile } from 'node:fs/promises';
import { CookieJar } from 'tough-cookie';
import { login as authenticate } from './auth/login.js';
import { createDktClient } from './dkt/client.js';
import { createEugyClient } from './eugyintezes/client.js';
import { createGradebookClient } from './gradebook/client.js';
import { serviceOrigins } from './http/origins.js';
import { createTransport } from './http/transport.js';
import type { ClientOptions, Credentials, KretaClient } from './types/index.js';

export function createClient(options: ClientOptions) {
  const http = createTransport(options.institute, options.fetch, options.timeout, serviceOrigins);
  const dkt = createDktClient(http);
  const eugyintezes = createEugyClient(http);
  const gradebook = createGradebookClient(http, options.role);

  async function login(credentials: Credentials): Promise<KretaClient> {
    const previousJar = http.jar;
    http.jar = new CookieJar();
    try {
      await authenticate(http, credentials);
    } catch (error) {
      http.jar = previousJar;
      throw error;
    }
    reset();
    return client;
  }
  async function isAuthenticated(): Promise<boolean> {
    const { response, url } = await http.request('/');
    await response.body?.cancel();
    return response.ok && url.origin === http.base && !/login/i.test(url.pathname);
  }
  async function saveSession(path: string): Promise<void> {
    await writeFile(
      path,
      JSON.stringify({ version: 1, cookies: await http.jar.serialize(), dkt: dkt.serialize() }),
      { mode: 0o600 },
    );
    await chmod(path, 0o600);
  }
  async function loadSession(path: string): Promise<KretaClient> {
    const saved = JSON.parse(await readFile(path, 'utf8'));
    http.jar = await CookieJar.deserialize(saved.version === 1 ? saved.cookies : saved);
    reset();
    dkt.restore(saved.dkt);
    return client;
  }
  function clearSession(): void {
    http.jar = new CookieJar();
    reset();
  }
  function reset(): void {
    gradebook.reset();
    dkt.reset();
    eugyintezes.reset();
  }

  const client = {
    ...gradebook.api,
    dkt: dkt.api,
    eugyintezes: eugyintezes.api,
    login,
    isAuthenticated,
    saveSession,
    loadSession,
    clearSession,
  };
  return client;
}

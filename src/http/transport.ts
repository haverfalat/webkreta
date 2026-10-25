import { CookieJar } from 'tough-cookie';
import {
  createApiError,
  createKretaError,
  createSessionExpiredError,
  isApiError,
} from '../errors.js';
import type { RequestOptions } from '../types/index.js';
import { identityOrigin } from './origins.js';

export function createTransport(
  institute: string,
  fetcher = globalThis.fetch,
  timeout = 30_000,
  serviceOrigins: readonly string[] = [],
) {
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(institute))
    throw new TypeError('institute must be a KRÉTA subdomain code');
  if (!Number.isFinite(timeout) || timeout <= 0) throw new TypeError('timeout must be positive');
  const base = 'https://' + institute.toLowerCase() + '.e-kreta.hu';
  const allowed = new Set([base, identityOrigin, ...serviceOrigins]);
  let jar = new CookieJar();

  function resolveUrl(path: string): URL {
    const url = new URL(path, base);
    if (url.protocol === 'http:' && allowed.has(`https://${url.host}`)) url.protocol = 'https:';
    if (!allowed.has(url.origin) || url.username || url.password)
      throw createKretaError('Request URL is outside the configured KRÉTA origins');
    return url;
  }

  async function request(
    path: string,
    options: RequestOptions = {},
  ): Promise<{ response: Response; url: URL }> {
    let url = resolveUrl(path);
    for (const [key, value] of Object.entries(options.query ?? {}))
      if (value != null) url.searchParams.set(key, String(value));
    let method = options.method ?? (options.form || options.json !== undefined ? 'POST' : 'GET');
    let body: BodyInit | undefined =
      options.form?.toString() ??
      (options.json !== undefined ? JSON.stringify(options.json) : undefined);
    const headers = new Headers(options.headers);
    headers.set('User-Agent', 'Mozilla/5.0 WebKreta/0.1');
    if (options.form) headers.set('Content-Type', 'application/x-www-form-urlencoded');
    if (options.json !== undefined) headers.set('Content-Type', 'application/json');
    for (let hop = 0; hop <= 15; hop++) {
      const cookie = await jar.getCookieString(url.href);
      headers.delete('Cookie');
      if (cookie) headers.set('Cookie', cookie);
      let response: Response;
      try {
        response = await fetcher(url.href, {
          method,
          headers,
          redirect: 'manual',
          signal: AbortSignal.timeout(timeout),
          ...(body !== undefined ? { body } : {}),
        });
      } catch {
        throw createKretaError(`Network request failed (${url.pathname})`);
      }
      for (const cookie of response.headers.getSetCookie()) await jar.setCookie(cookie, url.href);
      if (options.redirects !== false && [301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get('location');
        if (!location)
          throw createApiError(response.status, url.pathname, 'Redirect has no Location');
        const next = resolveUrl(new URL(location, url).href);
        if (/\/(?:logout|endsession)(?:[/?]|$)/i.test(next.pathname))
          throw createSessionExpiredError('The remote session ended; call client.login()');
        if (
          (response.status === 303 && method !== 'HEAD') ||
          ([301, 302].includes(response.status) && method === 'POST')
        ) {
          method = 'GET';
          body = undefined;
          headers.delete('Content-Type');
        }
        if (next.origin !== url.origin && body !== undefined)
          throw createKretaError('Refusing to replay a request body to another origin');
        if (next.origin !== url.origin) headers.delete('Authorization');
        await response.body?.cancel();
        url = next;
        continue;
      }
      return { response, url };
    }
    throw createKretaError('Too many KRÉTA redirects');
  }

  async function text(path: string, options: RequestOptions = {}): Promise<string> {
    const { response, url } = await request(path, options);
    if ([401, 498].includes(response.status) || /\/account\/login/i.test(url.pathname))
      throw createSessionExpiredError('Session expired; call client.login()');
    if (!response.ok) throw createApiError(response.status, url.pathname);
    return response.text();
  }

  async function json<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { response, url } = await request(path, {
      ...options,
      headers: {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...Object.fromEntries(new Headers(options.headers)),
      },
    });
    if ([401, 498].includes(response.status) || /\/account\/login/i.test(url.pathname))
      throw createSessionExpiredError('Session expired; call client.login()');
    if (!response.ok) throw createApiError(response.status, url.pathname);
    const text = await response.text();
    try {
      const data = JSON.parse(text) as T;
      if (data && typeof data === 'object' && 'Errors' in data && data.Errors)
        throw createApiError(response.status, url.pathname, 'KRÉTA returned grid errors');
      if (data && typeof data === 'object' && 'IsStatusError' in data && data.IsStatusError)
        throw createApiError(response.status, url.pathname, 'KRÉTA returned an application error');
      return data;
    } catch (error) {
      if (isApiError(error)) throw error;
      throw createApiError(
        response.status,
        url.pathname,
        'Expected JSON; received an unexpected response',
      );
    }
  }
  return {
    base,
    url: resolveUrl,
    request,
    text,
    json,
    get jar() {
      return jar;
    },
    set jar(value: CookieJar) {
      jar = value;
    },
  };
}

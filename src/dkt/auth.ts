import * as oauth from 'oauth4webapi';
import { createAuthenticationError, createSessionExpiredError, isKretaError } from '../errors.js';
import { dktOrigin as app, identityOrigin as issuer } from '../http/origins.js';
import type { DktConfig, DktSession, Transport } from '../types/index.js';
import { endpoints } from './endpoints.js';

export function createDktAuth(http: Transport) {
  let session: DktSession | undefined;
  let pending: Promise<DktSession> | undefined;
  const customFetch = async (
    input: string,
    init: oauth.CustomFetchOptions<string, URLSearchParams | undefined>,
  ) => {
    const { response } = await http.request(String(input), {
      method: init?.method ?? 'GET',
      headers: init?.headers ?? {},
      ...(init?.body ? { form: new URLSearchParams(String(init.body)) } : {}),
      redirects: false,
    });
    return response;
  };
  async function signIn(): Promise<DktSession> {
    const config = await http.json<DktConfig>(app + endpoints.auth.configuration);
    if (new URL(config.idpRedirectUri).origin !== app)
      throw createAuthenticationError('Unexpected DKT redirect origin');
    http.url(config.apiUrl);
    if (config.authType === 'bff') {
      await http.text(config.apiUrl + endpoints.auth.login, {
        query: { redirectUrl: config.idpRedirectUri },
      });
      const apiBase = await http.json<string>(config.apiUrl + endpoints.auth.apiBase);
      http.url(apiBase);
      return { accessToken: '', expiresAt: Date.now() + 300_000, apiBase };
    }
    const server = await http.json<oauth.AuthorizationServer>(issuer + endpoints.auth.discovery);
    if (
      server.issuer !== issuer ||
      !server.authorization_endpoint?.startsWith(issuer + '/') ||
      !server.token_endpoint?.startsWith(issuer + '/')
    )
      throw createAuthenticationError('Unexpected DKT identity provider');
    const client: oauth.Client = { client_id: config.idpClientId };
    const verifier = oauth.generateRandomCodeVerifier(),
      state = oauth.generateRandomState(),
      nonce = oauth.generateRandomNonce();
    const url = new URL(server.authorization_endpoint);
    url.search = new URLSearchParams({
      client_id: client.client_id,
      redirect_uri: config.idpRedirectUri,
      response_type: 'code',
      scope: config.idpScope,
      state,
      nonce,
      code_challenge: await oauth.calculatePKCECodeChallenge(verifier),
      code_challenge_method: 'S256',
    }).toString();
    const callback = await http.request(url.href);
    await callback.response.body?.cancel();
    if (callback.url.origin === issuer)
      throw createSessionExpiredError('DKT requires a current login; call client.login()');
    if (
      callback.url.origin !== app ||
      callback.url.pathname !== new URL(config.idpRedirectUri).pathname
    )
      throw createAuthenticationError('Unexpected DKT callback');
    const parameters = oauth.validateAuthResponse(
      { ...server, authorization_response_iss_parameter_supported: false },
      client,
      callback.url,
      state,
    );
    const response = await oauth.authorizationCodeGrantRequest(
      server,
      client,
      oauth.None(),
      parameters,
      config.idpRedirectUri,
      verifier,
      { [oauth.customFetch]: customFetch },
    );
    const tokens = await oauth.processAuthorizationCodeResponse(server, client, response, {
      expectedNonce: nonce,
      requireIdToken: true,
    });
    await oauth.validateApplicationLevelSignature(server, response, {
      [oauth.customFetch]: customFetch,
    });
    const apiBase = await http.json<string>(config.apiUrl + endpoints.auth.apiBase, {
      headers: { Authorization: 'Bearer ' + tokens.access_token },
    });
    http.url(apiBase);
    return {
      accessToken: tokens.access_token,
      expiresAt: Date.now() + (tokens.expires_in ?? 300) * 1000,
      apiBase,
    };
  }
  function get(): Promise<DktSession> {
    if (session && session.expiresAt > Date.now() + 5000) return Promise.resolve(session);
    if (!pending)
      pending = signIn()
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

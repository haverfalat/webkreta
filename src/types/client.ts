import type { createClient } from '../client.js';

export interface Credentials {
  username: string;
  password: string;
  totpSecret?: string;
  otp?: string | (() => string | Promise<string>);
  trustDevice?: boolean;
  rememberLogin?: boolean;
}
export interface ClientOptions {
  institute: string;
  timeout?: number;
  fetch?: typeof globalThis.fetch;
}
export type KretaClient = ReturnType<typeof createClient>;

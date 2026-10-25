import type { createTransport } from '../http/transport.js';

export type Query = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions {
  method?: string;
  query?: Query;
  form?: URLSearchParams;
  json?: unknown;
  headers?: HeadersInit;
  redirects?: boolean;
}
export type Transport = ReturnType<typeof createTransport>;

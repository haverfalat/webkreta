import type { Lookup, NativeLookup, Query, Transport } from '../types/index.js';
import { endpoints } from './endpoints.js';
import { normalizeLookup } from './lookups.mapper.js';

export async function getLookup(
  http: Transport,
  name: keyof typeof endpoints.lookups,
  query: Query = {},
): Promise<Lookup[]> {
  return lookup(http, endpoints.lookups[name], query);
}

export async function lookup(http: Transport, path: string, query: Query = {}): Promise<Lookup[]> {
  const rows = await http.json<NativeLookup[]>(path, {
    query: { 'filter[logic]': 'and', ...query },
  });
  return rows.map(normalizeLookup);
}

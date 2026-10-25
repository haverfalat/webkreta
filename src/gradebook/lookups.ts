import type { Lookup, NativeLookup, Query, Transport } from '../types/index.js';
import { endpoints } from './endpoints.js';
import { normalizeLookup } from './lookups.mapper.js';

export async function getLookup(
  http: Transport,
  name: keyof typeof endpoints.lookups,
  query: Query = {},
): Promise<Lookup[]> {
  const rows = await http.json<NativeLookup[]>(endpoints.lookups[name], {
    query: { 'filter[logic]': 'and', ...query },
  });
  return rows.map(normalizeLookup);
}

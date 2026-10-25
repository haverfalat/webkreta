import { createSessionExpiredError } from '../errors.js';
import type { EugyRequest, RecordData } from '../types/index.js';
import { record } from '../utils/records.js';
import { endpoints } from './endpoints.js';
import { normalizeSettings, normalizeUser } from './profile.mapper.js';

export async function me(request: EugyRequest) {
  const claims = await request<(RecordData & { type: string; value: string })[]>(
    endpoints.auth.user,
  );
  if (!Array.isArray(claims))
    throw createSessionExpiredError('e-ügyintézés session expired; call client.login()');

  return normalizeUser(claims);
}

export async function settings(request: EugyRequest) {
  const row = record(await request(endpoints.settings));

  return normalizeSettings(row);
}

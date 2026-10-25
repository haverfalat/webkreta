import type { DktRequest, RecordData } from '../types/index.js';
import { record } from '../utils/records.js';
import { endpoints } from './endpoints.js';
import { normalizeFeatures, normalizeStudent } from './profile.mapper.js';

export async function me(request: DktRequest) {
  const row = record(await request(endpoints.me));
  return normalizeStudent(row);
}

export async function features(request: DktRequest) {
  const flags = await request<RecordData>(endpoints.features);

  return normalizeFeatures(flags);
}

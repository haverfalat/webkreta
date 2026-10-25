import type { EugyRequest } from '../types/index.js';
import { record, records } from '../utils/records.js';
import { endpoints } from './endpoints.js';
import {
  normalizeCapabilities,
  normalizeInstitution,
  normalizeNotice,
} from './institution.mapper.js';

export async function capabilities(request: EugyRequest) {
  const [modules, permissions] = await Promise.all([
    request<string[]>(endpoints.modules),
    request<unknown>(endpoints.permissions),
  ]);
  return normalizeCapabilities(modules, permissions);
}

export async function institution(request: EugyRequest) {
  const row = record(await request(endpoints.institution));
  return normalizeInstitution(row);
}

export async function notices(request: EugyRequest) {
  return records(await request(endpoints.notices)).map(normalizeNotice);
}

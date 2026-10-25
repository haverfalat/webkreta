import type { CaseSummary, EugyRequest, ListOptions } from '../types/index.js';
import { limit } from '../utils/collections.js';
import { record, records } from '../utils/records.js';
import { normalizeCase, normalizeFee } from './cases.mapper.js';
import { endpoints } from './endpoints.js';

export async function requests(
  request: EugyRequest,
  options: ListOptions & { includeClosed?: boolean } = {},
): Promise<CaseSummary[]> {
  return limit(
    records(
      await request(endpoints.requests, { isLezartakIs: options.includeClosed ?? false }),
    ).map(normalizeCase),
    options,
  );
}

export async function requestDetails(request: EugyRequest, caseId: string | number) {
  return normalizeCase(record(await request(endpoints.request(caseId))));
}

export async function fees(
  request: EugyRequest,
  options: ListOptions & { schoolYear?: string } = {},
) {
  return limit(
    records(await request(endpoints.fees, { tanev: options.schoolYear })).map(normalizeFee),
    options,
  );
}

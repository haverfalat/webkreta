import type { DataRequestSummary, EugyRequest, ListOptions } from '../types/index.js';
import { limit } from '../utils/collections.js';
import { record, records } from '../utils/records.js';
import { endpoints } from './endpoints.js';
import { normalizeQuestionnaire, normalizeQuestionnaireSummary } from './questionnaires.mapper.js';

export async function dataRequests(
  request: EugyRequest,
  options: ListOptions & { includeClosed?: boolean } = {},
): Promise<DataRequestSummary[]> {
  return limit(
    records(
      await request(endpoints.dataRequests, {
        isLezartakIs: options.includeClosed ?? false,
      }),
    ).map(normalizeQuestionnaireSummary),
    options,
  );
}

export async function dataRequest(request: EugyRequest, requestId: string | number) {
  const row = record(await request(endpoints.dataRequest(requestId)));

  return normalizeQuestionnaire(row);
}

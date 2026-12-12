import type { Query, Transport } from '../types/index.js';
import { parsedData } from '../utils/html.js';
import { createInstitute } from './institute.js';
import { getLookup } from './lookups.js';
import { normalizeWeek } from './timetable.mapper.js';
import { getWeeks } from './timetable.query.js';

export function createSchoolClient(http: Transport) {
  function get<T = unknown>(path: string, query?: Query): Promise<T> {
    const url = http.url(path);
    if (url.origin !== http.base || !/^\/api\/[^/]+\/Get[^/]*(?:\/[^/]+)?$/i.test(url.pathname))
      throw new TypeError('get() accepts read-only school API paths');
    return http.json<T>(path, query ? { query } : {}).then(parsedData);
  }

  return {
    get,
    institute: createInstitute(http),
    weeks: async () => (await getWeeks(http)).map(normalizeWeek),
    lookups: {
      get: getLookup.bind(null, http),
      subjects: getLookup.bind(null, http, 'subjects'),
      absenceTypes: getLookup.bind(null, http, 'absenceTypes'),
      certificateTypes: getLookup.bind(null, http, 'certificateTypes'),
      schoolYears: getLookup.bind(null, http, 'schoolYears'),
    },
  };
}

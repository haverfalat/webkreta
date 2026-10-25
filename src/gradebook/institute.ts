import type { GridReadOptions, SchoolWorkplace, Transport, Workplace } from '../types/index.js';
import { endpoints } from './endpoints.js';
import { createGridResource } from './grid.js';
import { normalizeWorkplace } from './institute.mapper.js';

export function createInstitute(http: Transport) {
  const workplaces = createGridResource<SchoolWorkplace, Workplace>(
    http,
    endpoints.workplaces,
    {},
    normalizeWorkplace,
  );
  async function sites(workplaceId: string | number, options: GridReadOptions = {}) {
    const sites = createGridResource(http, endpoints.sites(workplaceId), {}, normalizeWorkplace);
    return sites(options);
  }

  return Object.assign(workplaces, { sites });
}

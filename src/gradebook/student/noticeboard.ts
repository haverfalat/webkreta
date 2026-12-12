import type { ListOptions, RecordData, Transport } from '../../types/index.js';
import { validateLimit } from '../../utils/collections.js';
import { endpoints } from '../endpoints.js';
import { normalizeNoticeboardEntry } from './noticeboard.mapper.js';

export function createNoticeboard(http: Transport) {
  async function entries(startIndex = 0, range = 10) {
    const response = await readEntries(startIndex, range);
    return response.FaliujsagElemek.map(normalizeNoticeboardEntry);
  }
  function readEntries(startIndex = 0, range = 10) {
    if (
      !Number.isSafeInteger(startIndex) ||
      startIndex < 0 ||
      !Number.isSafeInteger(range) ||
      range < 1 ||
      range > 100
    )
      throw new TypeError('Invalid noticeboard range');

    return http.json<RecordData & { FaliujsagElemek: RecordData[] }>(endpoints.noticeboard, {
      query: { startindex: startIndex, range },
    });
  }
  async function noticeboard(options: ListOptions = {}) {
    const count = options.limit ?? 20;
    validateLimit(count);
    const result: Awaited<ReturnType<typeof entries>> = [];
    for (let page = 0; result.length < count && page < 1000; page++) {
      const rows = await entries(page * 10, 10);
      result.push(...rows);
      if (rows.length < 10) break;
    }
    return result.slice(0, count);
  }
  return Object.assign(noticeboard, { entries });
}

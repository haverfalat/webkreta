import type {
  GridOptions,
  GridReadOptions,
  GridResponse,
  Query,
  RecordData,
  Transport,
} from '../types/index.js';
import { validateLimit } from '../utils/collections.js';
import { parsedData } from '../utils/html.js';

export function gridQuery(options: GridOptions = {}, defaults: GridOptions = {}): Query {
  const merged = { ...defaults, ...options };
  const page = merged.page ?? 1,
    pageSize = merged.pageSize ?? 100;
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(pageSize) ||
    pageSize < 1 ||
    pageSize > 1000
  )
    throw new TypeError('page must be positive; pageSize must be 1–1000');
  return {
    sort: merged.sort ?? '',
    group: merged.group ?? '',
    filter: merged.filter ?? '',
    data: JSON.stringify({ ...defaults.data, ...options.data }),
    page,
    pageSize,
    _: Date.now(),
    ...merged.query,
  };
}
export function gridRows<T = RecordData>(response: GridResponse<T> | T[]): T[] {
  if (Array.isArray(response)) return response;
  if (response && response.Data === null && response.Total === 0) return [];
  if (!response || !Array.isArray(response.Data))
    throw new TypeError('Expected a KRÉTA grid response');
  return response.Data;
}

export async function* iterateGrid<T>(
  fetchPage: (options: GridOptions) => Promise<GridResponse<T>>,
  options: GridOptions = {},
): AsyncGenerator<T> {
  let count = ((options.page ?? 1) - 1) * (options.pageSize ?? 100);
  for (let page = options.page ?? 1, pages = 0; pages < 1000; page++, pages++) {
    const response = await fetchPage({ ...options, page });
    const rows = gridRows(response);
    for (const row of rows) {
      count++;
      yield row;
    }
    if (!rows.length || (Number.isFinite(response.Total) && count >= response.Total)) return;
  }
  throw new RangeError('Pagination exceeded 1000 pages');
}

export function createGridResource<T = RecordData, Result = T>(
  http: Transport,
  path: string,
  defaults: GridOptions = {},
  normalize?: (row: T) => Result,
) {
  function list(options: GridOptions = {}): Promise<GridResponse<T>> {
    return http.json(path, { query: gridQuery(options, defaults) });
  }
  async function rows(options: GridOptions = {}): Promise<T[]> {
    return gridRows(await list(options));
  }
  function iterate(options: GridOptions = {}): AsyncGenerator<T> {
    return iterateGrid(list, options);
  }
  async function all(options: GridOptions = {}): Promise<T[]> {
    const result: T[] = [];
    for await (const row of iterate(options)) result.push(row);
    return result;
  }
  async function fetchRecords(options: GridReadOptions = {}): Promise<Result[]> {
    validateLimit(options.limit);
    if (options.limit === 0) return [];
    const result: Result[] = [];
    for await (const row of iterate(options)) {
      result.push(parsedData(normalize ? normalize(row) : (row as unknown as Result)));
      if (options.limit !== undefined && result.length >= options.limit) break;
    }
    return result;
  }
  async function* parsedRows(options: GridOptions = {}): AsyncGenerator<T> {
    for await (const row of iterate(options)) yield parsedData(row);
  }
  return Object.assign(fetchRecords, {
    path,
    list: async (options: GridOptions = {}) => parsedData(await list(options)),
    rows: async (options: GridOptions = {}) => parsedData(await rows(options)),
    iterate: parsedRows,
    all: async (options: GridOptions = {}) => parsedData(await all(options)),
  });
}

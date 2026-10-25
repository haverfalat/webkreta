export type RecordData = Record<string, unknown>;
export interface ApiSource<T = RecordData> {
  source: T;
}

export interface ListOptions {
  limit?: number;
}

import type { ApiSource, RecordData } from './common.js';

export interface NativeLookup extends RecordData {
  Text: string;
  Value: string;
  Disabled?: boolean;
  Selected?: boolean;
  IsSelected?: boolean;
  GroupName?: string | null;
}
export interface Lookup extends ApiSource<NativeLookup> {
  id: string;
  name: string;
  selected: boolean;
  disabled: boolean;
  group: string | null;
}

import type { Lookup, NativeLookup } from '../types/index.js';
import { parsedData } from '../utils/html.js';

export function normalizeLookup(row: NativeLookup): Lookup {
  return parsedData({
    source: row,
    id: row.Value,
    name: row.Text,
    selected: row.Selected ?? row.IsSelected ?? false,
    disabled: row.Disabled ?? false,
    group: row.GroupName ?? null,
  });
}

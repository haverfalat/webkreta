import type { DktMaterial, DktMaterialsOptions, DktRequest } from '../types/index.js';
import { validateLimit } from '../utils/collections.js';
import { parsedData } from '../utils/html.js';
import { records } from '../utils/records.js';
import { normalizeMaterial } from './materials.mapper.js';
import { materialPage } from './materials.query.js';

export async function materials(
  request: DktRequest,
  options: DktMaterialsOptions = {},
): Promise<DktMaterial[]> {
  const scope = options.scope ?? 'institution',
    count = options.limit ?? 50;
  validateLimit(count);
  if (!['institution', 'global', 'personal'].includes(scope))
    throw new TypeError('scope must be institution, global, or personal');
  const result: DktMaterial[] = [];
  for (let page = 1; page <= 1000 && result.length < count; page++) {
    const response = await materialPage(request, { ...options, page });
    const rows = records(response.tananyagok ?? []);
    result.push(...rows.map((row) => normalizeMaterial(row, scope)));
    if (
      rows.length === 0 ||
      typeof response.osszesOldal !== 'number' ||
      page >= response.osszesOldal
    )
      break;
  }
  return result.slice(0, count);
}

export async function listMaterials(
  request: DktRequest,
  options: DktMaterialsOptions & { page?: number } = {},
) {
  return parsedData(await materialPage(request, options));
}

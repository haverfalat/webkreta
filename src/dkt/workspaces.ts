import type { DktRequest, DktWorkspace, DktWorkspaceOptions, RecordData } from '../types/index.js';
import { limit, uniqueBy } from '../utils/collections.js';
import { records, text } from '../utils/records.js';
import { endpoints } from './endpoints.js';
import { normalizeConsultation, normalizeWorkspace } from './workspaces.mapper.js';

export async function workspaces(
  request: DktRequest,
  options: DktWorkspaceOptions = {},
): Promise<DktWorkspace[]> {
  const paths = [
    endpoints.workspaces,
    ...(options.includeArchived ? [endpoints.archivedWorkspaces] : []),
    ...(options.includeCalculated ? [endpoints.calculatedWorkspaces] : []),
  ];
  const rows = (await Promise.all(paths.map((path) => request(path)))).flatMap(records);
  return limit(rows.map(normalizeWorkspace), options);
}

export async function consultations(request: DktRequest, workspace?: DktWorkspace) {
  const spaces = workspace ? [workspace] : await workspaces(request);
  const result: RecordData[] = [];
  for (const space of spaces) {
    const rows = records(
      await request(endpoints.consultations, undefined, {
        csoportId: Number(space.groupId ?? 0),
        osztalyId: Number(space.classId ?? 0),
        tantargyId: Number(space.subjectId),
        alkalmazottId: Number(space.teacherId),
      }),
    );
    result.push(...rows);
  }
  return uniqueBy(result, (row) => text(row.id)).map(normalizeConsultation);
}

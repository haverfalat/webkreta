import { readDownload } from '../http/download.js';
import type { DktRequest, Transport } from '../types/index.js';
import { records } from '../utils/records.js';
import { endpoints } from './endpoints.js';
import { normalizeAssignmentFile } from './files.mapper.js';

export async function assignmentFiles(
  request: DktRequest,
  assignmentId: string | number,
  kind: 'homework' | 'classwork' = 'homework',
) {
  const rows = records(await request(endpoints.assignmentFiles(assignmentId, kind)));
  return rows.map(normalizeAssignmentFile);
}

export async function downloadMaterial(
  http: Transport,
  request: DktRequest,
  materialId: string | number,
  fileId: string | number,
  scope: 'institution' | 'global' | 'personal' = 'institution',
) {
  const url = await request<string>(endpoints.materialFile(materialId, fileId, scope));
  const result = await http.request(url);
  return readDownload(result.response, '/dkt/materials/download');
}

export async function downloadAssignmentFile(
  http: Transport,
  request: DktRequest,
  assignmentId: string | number,
  fileId: string | number,
  kind: 'homework' | 'classwork' = 'homework',
) {
  const url = await request<string>(endpoints.assignmentFile(assignmentId, fileId, kind));
  const result = await http.request(url);
  return readDownload(result.response, '/dkt/assignments/download');
}

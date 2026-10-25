import type { RecordData } from '../types/index.js';
import { parsedData } from '../utils/html.js';

export function normalizeUser(claims: (RecordData & { type: string; value: string })[]) {
  const value = (key: string) => claims.find((claim) => claim.type === key)?.value ?? null;
  return parsedData({
    source: claims,
    id: value('sub'),
    name: value('name'),
    username: value('kreta:user_name'),
    email: value('email'),
    institution: value('kreta:institute_code'),
    schoolYearId: value('kreta:school_year_id'),
    roles: claims.filter((claim) => claim.type === 'role').map((claim) => claim.value),
  });
}

export function normalizeSettings(row: RecordData) {
  const msg = (row.uzenet ?? {}) as RecordData;
  return parsedData({
    source: row,
    notifyAboutMessages: msg.ertesitesUzeneteimrol === true,
    notifyChildAboutMessages: msg.gyerekemErtesiteseUzeneteimrol === true,
  });
}

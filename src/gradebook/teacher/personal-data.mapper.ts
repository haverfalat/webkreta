import type { TeacherStudentPersonalData } from '../../types/index.js';
import { normalizeDate } from '../../utils/dates.js';
import { parsedData } from '../../utils/html.js';

export function normalizeStudentPersonalData(
  studentId: string | number,
  fields: Record<string, string>,
): TeacherStudentPersonalData {
  const get = (name: string) => fields[name] || null;
  const fullName = (title: string | null, family: string | null, given: string | null) =>
    [title, family, given].filter(Boolean).join(' ') || null;
  const title = get('EloTag');
  const lastName = get('CsaladiNev');
  const firstName = get('Utonev');
  return parsedData({
    source: { fields },
    id: String(studentId),
    name: fullName(title, lastName, firstName),
    nameWithoutTitle: fullName(null, lastName, firstName),
    firstName,
    lastName,
    title,
    birthName: fullName(get('SzuletesiElotag'), get('SzuletesiCsaladNev'), get('SzuletesiUtonev')),
    birthDate: normalizeDate(get('SzuletesiIdo')),
    birthPlace: get('SzuletesiHely'),
    birthCountry: get('SzuletesiOrszag'),
    nationality: get('Allampolgarsag'),
    gender: get('Neme'),
    oktatasiAzonosito: get('OktatasiAzonosito'),
    tajNumber: get('Tajszam'),
    taxId: get('AdoazonositoJel'),
    username: get('BelepesiNev'),
    motherName: fullName(get('AnyjaElotag'), get('AnyjaCsaladiNeve'), get('AnyjaUtonev')),
  });
}

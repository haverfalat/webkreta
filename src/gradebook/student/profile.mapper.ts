import type { RecordData } from '../../types/index.js';
import { normalizeDate } from '../../utils/dates.js';
import { parsedData } from '../../utils/html.js';
import { nullableText, text } from '../../utils/records.js';

export function normalizeProfile(fields: Record<string, string>) {
  const get = (name: string) => fields[name] ?? null;
  const firstName = get('AlapAdat_Utonev'),
    lastName = get('AlapAdat_CsaladiNev');
  return parsedData({
    source: { fields },
    name: [lastName, firstName].filter(Boolean).join(' '),
    firstName,
    lastName,
    birthDate: normalizeDate(get('AlapAdat_SzuletesiIdo_SDATE')),
    birthPlace: get('AlapAdat_SzuletesiHely'),
    className: get('AlapAdat_OsztalyNev'),
    classTeacher: get('AlapAdat_OsztalyfonokNev'),
    username: get('AlapAdat_BelepesiNev'),
    email: get('Elerhetosegek.ErtesitesiEmail.EmailCim'),
    phone: get('Elerhetosegek.ErtesitesiTelefon.TelefonSzam'),
  });
}

export function normalizeContact(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.ID ?? row.CimTargy),
    type: text(row.CimTipus_DNAME ?? row.CimTargy),
    value: text(
      row.ElerhetosegCim ??
        [row.Irsz, row.Varos, row.Kozterulet, row.KozteruletJellegeNev, row.HazSzam]
          .filter(Boolean)
          .join(' '),
    ),
    default: row.Alapertelmezett_BOOL === true,
    address: {
      postalCode: nullableText(row.Irsz),
      city: nullableText(row.Varos),
      street: nullableText(row.Kozterulet),
      streetType: nullableText(row.KozteruletJellegeNev),
      houseNumber: nullableText(row.HazSzam),
      building: nullableText(row.Epulet),
      staircase: nullableText(row.LepcsoHaz),
      floor: nullableText(row.Emelet),
      door: nullableText(row.Ajto),
    },
  });
}

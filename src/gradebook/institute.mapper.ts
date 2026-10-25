import type { RecordData } from '../types/index.js';
import { parsedData } from '../utils/html.js';
import { nullableText, text } from '../utils/records.js';

export function normalizeWorkplace(row: RecordData) {
  return parsedData({
    source: row,
    id: text(row.ID),
    name: text(row.Nev ?? row.OktatasiNevelesiFeladatTipus_DNAME),
    educationTaskTypeId: nullableText(row.OktatasiNevelesiFeladatTipus),
    educationTaskType: nullableText(row.OktatasiNevelesiFeladatTipus_DNAME),
    siteId: nullableText(row.FeladatEllatasiHelyID),
    workplaceId: nullableText(row.IntezmenyMukodesiHelyId),
    code: nullableText(row.MukodesiHelyAzonosito),
    branch: row.Tagintezmeny_BOOL === true,
    branchCode: nullableText(row.TagintezmenyiKod),
    postalCode: text(row.Iranyitoszam),
    city: text(row.Varos),
    phone: text(row.Telefon),
    email: text(row.Email),
    type: text(row.C_MUKODESIHELYTIPUSA_DNAME),
    headquarters: row.Szekhely_BOOL === true,
  });
}

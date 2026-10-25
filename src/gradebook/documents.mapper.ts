import { load } from 'cheerio';
import type { DigitalDocument, DigitalDocumentSummary } from '../types/index.js';
import { normalizeTimestamp } from '../utils/dates.js';
import { parsedData } from '../utils/html.js';
import { nullableText, text } from '../utils/records.js';

export function normalizeDigitalDocument(row: DigitalDocument): DigitalDocumentSummary {
  return parsedData({
    source: row,
    id: text(row.BizonyitvanyId ?? row.ID),
    title: text(row.DokumentumSorszama ?? row.DokumentumTipus),
    number: text(row.DokumentumSorszama),
    type: text(row.DokumentumTipus),
    schoolYear: text(row.TanevNev),
    status: text(row.StatuszNev ?? row.Statusz),
    publishedAt: normalizeTimestamp(row.KozzetetelIdo),
    downloadUrl: nullableText(row.LetoltesiLink),
    downloadable: typeof row.LetoltesiLink === 'string' && row.LetoltesiLink.length > 0,
  });
}

export function parseReportAvailability(html: string) {
  const $ = load(html);
  return {
    semesterAvailable:
      $('#openPanelBar').length > 0 &&
      !$('#openPanelBar').is('[disabled]') &&
      !/"#openPanelBar"\)\.kendoButton\(\{[^}]*"enable":false/.test(html),
    yearEndAvailable:
      $('#closePanelBar').length > 0 &&
      !$('#closePanelBar').is('[disabled]') &&
      !/"#closePanelBar"\)\.kendoButton\(\{[^}]*"enable":false/.test(html),
  };
}

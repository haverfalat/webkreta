import {
  createApiError,
  createSessionExpiredError,
  createUnsupportedFeatureError,
} from '../../errors.js';
import { readDownload } from '../../http/download.js';
import type {
  DigitalDocument,
  DigitalDocumentSummary,
  Download,
  Transport,
} from '../../types/index.js';
import { normalizeDigitalDocument, parseReportAvailability } from '../documents.mapper.js';
import { endpoints } from '../endpoints.js';
import { createGridResource } from '../grid.js';

export function createDocuments(http: Transport) {
  const digital = createGridResource<DigitalDocument, DigitalDocumentSummary>(
    http,
    endpoints.digitalDocuments,
    {},
    normalizeDigitalDocument,
  );

  async function reports() {
    return parseReportAvailability(await http.text(endpoints.reports));
  }

  async function downloadDigital(
    documentOrId: DigitalDocument | DigitalDocumentSummary | string | number,
  ): Promise<Download> {
    let document: DigitalDocument;
    if (typeof documentOrId === 'object' && 'LetoltesiLink' in documentOrId)
      document = documentOrId;
    else {
      const target = typeof documentOrId === 'object' ? documentOrId.id : documentOrId;
      const found = (await digital.all()).find(
        (row) => String(row.BizonyitvanyId ?? row.ID) === String(target),
      );
      if (!found) throw createApiError(404, '/documents', 'Digital document not found');
      document = found;
    }
    if (!document.LetoltesiLink || document.BizonyitvanyId == null)
      throw new TypeError('Pass an available row from documents.digital.list()');
    return download(
      endpoints.downloadDigital,
      new URLSearchParams({
        url: document.LetoltesiLink,
        bizonyitvanyId: String(document.BizonyitvanyId),
      }),
    );
  }

  async function downloadReport(kind: 'semester' | 'yearEnd'): Promise<Download> {
    const available = await reports();
    if (!(kind === 'semester' ? available.semesterAvailable : available.yearEndAvailable))
      throw createUnsupportedFeatureError(
        'This report is not available for the current school year',
      );
    return download(endpoints.downloadReport[kind], new URLSearchParams());
  }

  async function downloadCertificates(schoolYearId: string | number): Promise<Download> {
    return download(
      endpoints.downloadCertificates,
      new URLSearchParams({ TanevId: String(schoolYearId) }),
    );
  }

  async function download(path: string, form: URLSearchParams): Promise<Download> {
    const { response, url } = await http.request(path, { form });
    if (/\/account\/login/i.test(url.pathname))
      throw createSessionExpiredError('Session expired; call client.login()');
    if (!response.ok) throw createApiError(response.status, path);
    return readDownload(response, path);
  }

  return { digital, reports, downloadDigital, downloadReport, downloadCertificates };
}

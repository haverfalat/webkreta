import type { ApiSource, RecordData } from './common.js';

export interface DigitalDocument extends RecordData {
  LetoltesiLink: string;
  BizonyitvanyId: number | string;
}
export interface DigitalDocumentSummary extends ApiSource<DigitalDocument> {
  number: string;
  downloadUrl: string | null;
  id: string;
  title: string;
  type: string;
  schoolYear: string;
  status: string;
  publishedAt: string | null;
  downloadable: boolean;
}

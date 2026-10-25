import { parse as parseDisposition } from 'content-disposition';
import { createApiError, createSessionExpiredError } from '../errors.js';
import type { Download } from '../types/index.js';

export async function readDownload(response: Response, path: string): Promise<Download> {
  if ([401, 498].includes(response.status))
    throw createSessionExpiredError('Session expired; call client.login()');
  if (!response.ok) throw createApiError(response.status, path);
  const contentType = response.headers.get('content-type') ?? 'application/octet-stream';
  if (!response.headers.get('content-disposition') && /html|json/i.test(contentType))
    throw createApiError(response.status, path, 'Expected a file response');
  let filename: string | null = null;
  const disposition = response.headers.get('content-disposition');
  if (disposition) {
    try {
      const name = parseDisposition(disposition).parameters.filename;
      if (name)
        filename = name
          .split(/[\\/]/)
          .pop()!
          .replace(/[\x00-\x1f]/g, '');
    } catch {}
  }
  return { bytes: new Uint8Array(await response.arrayBuffer()), contentType, filename };
}

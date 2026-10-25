import type { errorCodes } from '../errors.js';

export type KretaErrorCode = (typeof errorCodes)[number];
export type KretaError = Error & { readonly code: KretaErrorCode };
export type ApiError = KretaError & {
  readonly code: 'API_ERROR';
  readonly status: number;
  readonly path: string;
};

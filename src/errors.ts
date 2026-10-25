import type { ApiError, KretaError, KretaErrorCode } from './types/index.js';

export const errorCodes = [
  'KRETA_ERROR',
  'AUTHENTICATION_ERROR',
  'TWO_FACTOR_ERROR',
  'SESSION_EXPIRED',
  'API_ERROR',
  'UNSUPPORTED_FEATURE',
] as const;

function error<C extends KretaErrorCode>(
  name: string,
  code: C,
  message: string,
): Error & { code: C } {
  return Object.assign(new Error(message), { name, code });
}
export const createKretaError = (message: string) => error('KretaError', 'KRETA_ERROR', message);
export const createAuthenticationError = (message: string) =>
  error('AuthenticationError', 'AUTHENTICATION_ERROR', message);
export const createTwoFactorError = (message: string) =>
  error('TwoFactorError', 'TWO_FACTOR_ERROR', message);
export const createSessionExpiredError = (message: string) =>
  error('SessionExpiredError', 'SESSION_EXPIRED', message);
export const createUnsupportedFeatureError = (message: string) =>
  error('UnsupportedFeatureError', 'UNSUPPORTED_FEATURE', message);
export function createApiError(
  status: number,
  path: string,
  message = 'KRÉTA request failed',
): ApiError {
  return Object.assign(error('ApiError', 'API_ERROR', `${message} (${status}, ${path})`), {
    status,
    path,
  });
}
export function isKretaError(value: unknown): value is KretaError {
  return (
    value instanceof Error && 'code' in value && errorCodes.includes(value.code as KretaErrorCode)
  );
}
export function isApiError(value: unknown): value is ApiError {
  return isKretaError(value) && value.code === 'API_ERROR';
}
export function isSessionExpiredError(
  value: unknown,
): value is KretaError & { code: 'SESSION_EXPIRED' } {
  return isKretaError(value) && value.code === 'SESSION_EXPIRED';
}

import { isSessionExpiredError } from '../errors.js';

export async function retryExpiredSession<T>(
  request: () => Promise<T>,
  reset: () => void,
): Promise<T> {
  try {
    return await request();
  } catch (error) {
    if (!isSessionExpiredError(error)) throw error;
    reset();
    return request();
  }
}

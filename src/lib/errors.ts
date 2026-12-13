import { ApiError } from '../api/http';

/** A translatable description of an error: a translation key plus its parameters. */
export type ErrorInfo =
  | { key: 'errors.request'; status: number; reason: string }
  | { key: 'errors.network' }
  | { key: 'errors.generic' };

export function toErrorInfo(err: unknown): ErrorInfo {
  if (err instanceof ApiError) return { key: 'errors.request', status: err.status, reason: err.reason };
  if (err instanceof TypeError) return { key: 'errors.network' }; // fetch rejects with TypeError when offline
  return { key: 'errors.generic' };
}

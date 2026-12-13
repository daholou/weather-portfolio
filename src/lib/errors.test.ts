import { describe, expect, it } from 'vitest';
import { ApiError } from '../api/http';
import { toErrorInfo } from './errors';

describe('toErrorInfo', () => {
  it('keeps the status and reason of an API error', () => {
    expect(toErrorInfo(new ApiError(400, 'Invalid latitude'))).toEqual({
      key: 'errors.request',
      status: 400,
      reason: 'Invalid latitude',
    });
  });

  it('treats a TypeError from fetch as a network error', () => {
    expect(toErrorInfo(new TypeError('Failed to fetch'))).toEqual({ key: 'errors.network' });
  });

  it('falls back to a generic error', () => {
    expect(toErrorInfo(new Error('boom'))).toEqual({ key: 'errors.generic' });
    expect(toErrorInfo('weird')).toEqual({ key: 'errors.generic' });
  });
});

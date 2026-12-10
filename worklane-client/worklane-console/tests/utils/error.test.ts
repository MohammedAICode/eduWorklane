import { AxiosError, type AxiosResponse } from 'axios';
import { describe, expect, it } from 'vitest';
import { MESSAGES } from '../../src/constants/messages';
import { getErrorMessage } from '../../src/utils/error';

const withResponse = (data: unknown) =>
  new AxiosError('failed', undefined, undefined, undefined, {
    status: 400,
    data,
  } as AxiosResponse);

describe('getErrorMessage', () => {
  it('returns the API message', () => {
    expect(getErrorMessage(withResponse({ message: 'Invalid username or password' }))).toBe(
      'Invalid username or password',
    );
  });

  it('falls back when the response has no usable message', () => {
    expect(getErrorMessage(withResponse({}))).toBe(MESSAGES.GENERIC_ERROR);
    expect(getErrorMessage(withResponse({ message: '' }))).toBe(MESSAGES.GENERIC_ERROR);
    expect(getErrorMessage(withResponse(undefined))).toBe(MESSAGES.GENERIC_ERROR);
  });

  it('reports a network error when there is no response', () => {
    expect(getErrorMessage(new AxiosError('Network Error'))).toBe(MESSAGES.NETWORK_ERROR);
  });

  it('returns the generic message for non-axios errors', () => {
    expect(getErrorMessage(new Error('boom'))).toBe(MESSAGES.GENERIC_ERROR);
    expect(getErrorMessage('boom')).toBe(MESSAGES.GENERIC_ERROR);
  });
});

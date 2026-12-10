import { renderHook, waitFor } from '@testing-library/react';
import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { useFetch } from '../../src/hooks/useFetch';

describe('useFetch', () => {
  it('loads data and reloads on demand', async () => {
    const load = vi.fn().mockResolvedValue('ok');
    const { result } = renderHook(() => useFetch(load));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.data).toBe('ok'));
    act(() => result.current.reload());
    await waitFor(() => expect(load).toHaveBeenCalledTimes(2));
  });

  it('exposes an error message when loading fails', async () => {
    const load = vi.fn().mockRejectedValue(new Error('x'));
    const { result } = renderHook(() => useFetch(load));
    await waitFor(() => expect(result.current.error).not.toBe(''));
    expect(result.current.loading).toBe(false);
  });
});

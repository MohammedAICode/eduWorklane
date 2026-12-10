import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../utils/error';

interface FetchState<T> {
  data: T | null;
  loading: boolean;
  error: string;
}

export const useFetch = <T>(load: () => Promise<T>) => {
  const [state, setState] = useState<FetchState<T>>({ data: null, loading: true, error: '' });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    load()
      .then((data) => active && setState({ data, loading: false, error: '' }))
      .catch(
        (error) =>
          active && setState((s) => ({ ...s, loading: false, error: getErrorMessage(error) })),
      );
    return () => {
      active = false;
    };
  }, [load, tick]);

  const reload = useCallback(() => setTick((value) => value + 1), []);
  return { ...state, reload };
};

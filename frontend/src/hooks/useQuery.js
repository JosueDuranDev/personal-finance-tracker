import { useCallback, useEffect, useState } from 'react';

/**
 * Load data with `fetcher(signal)` whenever `key` changes.
 * Outdated requests are aborted, so a slow response never overwrites a newer one.
 */
export function useQuery(fetcher, key) {
  const [state, setState] = useState({ data: null, error: null, key: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetcher(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setState({ data, error: null, key });
      },
      (error) => {
        if (!controller.signal.aborted) setState({ data: null, error, key });
      },
    );
    return () => controller.abort();
    // `key` describes everything the fetcher depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const isCurrent = state.key === key;
  return {
    data: isCurrent ? state.data : null,
    error: isCurrent ? state.error : null,
    reload,
  };
}

import { useEffect, useState } from 'react';
import type { City, WeatherSource } from '../types/weather';
import { errorMessage } from './errorMessage';

interface SearchState {
  source: WeatherSource | null;
  query: string;
  results: City[];
  error: string | null;
}

const MIN_LENGTH = 2;
const DEBOUNCE_MS = 300;

/** Debounced city search; stale or out-of-order replies are aborted and ignored. */
export function useCitySearch(source: WeatherSource, query: string) {
  const q = query.trim();
  const [state, setState] = useState<SearchState>({ source: null, query: '', results: [], error: null });

  useEffect(() => {
    if (q.length < MIN_LENGTH) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      source.searchCities(q, ctrl.signal).then(
        (results) => !ctrl.signal.aborted && setState({ source, query: q, results, error: null }),
        (err) => !ctrl.signal.aborted && setState({ source, query: q, results: [], error: errorMessage(err) }),
      );
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [source, q]);

  const active = q.length >= MIN_LENGTH;
  const fresh = active && state.source === source && state.query === q;
  return {
    results: fresh ? state.results : [],
    error: fresh ? state.error : null,
    loading: active && !fresh,
  };
}

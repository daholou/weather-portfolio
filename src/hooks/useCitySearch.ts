import { useEffect, useState } from 'react';
import { toErrorInfo, type ErrorInfo } from '../lib/errors';
import type { Language } from '../lib/language';
import type { City, WeatherSource } from '../types/weather';

interface SearchState {
  key: string;
  source: WeatherSource | null;
  results: City[];
  error: ErrorInfo | null;
}

const MIN_LENGTH = 2;
const DEBOUNCE_MS = 300;

/** Debounced city search; stale or out-of-order replies are aborted and ignored. */
export function useCitySearch(source: WeatherSource, query: string, language: Language) {
  const q = query.trim();
  const key = `${language}|${q}`;
  const [state, setState] = useState<SearchState>({ key: '', source: null, results: [], error: null });

  useEffect(() => {
    if (q.length < MIN_LENGTH) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      source.searchCities(q, { language, signal: ctrl.signal }).then(
        (results) => !ctrl.signal.aborted && setState({ key, source, results, error: null }),
        (err) => !ctrl.signal.aborted && setState({ key, source, results: [], error: toErrorInfo(err) }),
      );
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [source, q, language, key]);

  const active = q.length >= MIN_LENGTH;
  const fresh = active && state.source === source && state.key === key;
  return {
    results: fresh ? state.results : [],
    error: fresh ? state.error : null,
    loading: active && !fresh,
  };
}

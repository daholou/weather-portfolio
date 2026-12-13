import { useEffect, useMemo, useState } from 'react';
import { scoreHours, summarize } from '../lib/agreement';
import type { City, MultiModelForecast, WeatherSource } from '../types/weather';
import { toErrorInfo, type ErrorInfo } from '../lib/errors';

interface ForecastState {
  source: WeatherSource | null;
  city: City | null;
  data: MultiModelForecast | null;
  error: ErrorInfo | null;
}

export function useForecast(source: WeatherSource, city: City | null) {
  const [state, setState] = useState<ForecastState>({ source: null, city: null, data: null, error: null });

  useEffect(() => {
    if (!city) return;
    const ctrl = new AbortController();
    source.getForecast(city, ctrl.signal).then(
      (data) => !ctrl.signal.aborted && setState({ source, city, data, error: null }),
      (err) => !ctrl.signal.aborted && setState({ source, city, data: null, error: toErrorInfo(err) }),
    );
    return () => ctrl.abort();
  }, [source, city]);

  const fresh = city !== null && state.source === source && state.city === city;
  const data = fresh ? state.data : null;
  const hourScores = useMemo(() => (data ? scoreHours(data.hours) : []), [data]);
  const summary = useMemo(() => (data ? summarize(hourScores) : null), [data, hourScores]);

  return {
    data,
    hourScores,
    summary,
    error: fresh ? state.error : null,
    loading: city !== null && !fresh,
  };
}

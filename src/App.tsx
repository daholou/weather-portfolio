import { useState } from 'react';
import { CitySearch } from './components/CitySearch';
import { ForecastPanel } from './components/ForecastPanel';
import { Header } from './components/Header';
import { StatusMessage } from './components/StatusMessage';
import { TrustSummary } from './components/TrustSummary';
import { useDemoMode } from './hooks/useDemoMode';
import { useForecast } from './hooks/useForecast';
import { useWeatherSource } from './hooks/useWeatherSource';
import type { City } from './types/weather';

export default function App() {
  const [demo, setDemo] = useDemoMode();
  const source = useWeatherSource(demo);
  const [city, setCity] = useState<City | null>(null);
  const { data, hourScores, summary, loading, error } = useForecast(source, city);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8">
      <Header demo={demo} onDemoChange={setDemo} />
      {demo && (
        <StatusMessage kind="info">
          Demo Mode: seeded sample data, no network requests. Try Paris, Berlin, New York, Tokyo or Cotonou.
        </StatusMessage>
      )}
      <CitySearch source={source} onSelect={setCity} />
      {!city && <StatusMessage kind="info">Search for a city to compare the three forecast models.</StatusMessage>}
      {loading && <StatusMessage kind="loading">Loading forecasts for {city?.name}…</StatusMessage>}
      {error && <StatusMessage kind="error">Couldn't load the forecast: {error}</StatusMessage>}
      {data && summary && (
        <>
          <TrustSummary city={data.city} summary={summary} />
          <ForecastPanel forecast={data} hourScores={hourScores} />
        </>
      )}
    </main>
  );
}

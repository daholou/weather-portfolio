import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CitySearch } from './components/CitySearch';
import { ForecastPanel } from './components/ForecastPanel';
import { Header } from './components/Header';
import { StatusMessage } from './components/StatusMessage';
import { TrustSummary } from './components/TrustSummary';
import { useDemoMode } from './hooks/useDemoMode';
import { useErrorText } from './hooks/useErrorText';
import { useForecast } from './hooks/useForecast';
import { useWeatherSource } from './hooks/useWeatherSource';
import type { City } from './types/weather';

export default function App() {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const [demo, setDemo] = useDemoMode();
  const source = useWeatherSource(demo);
  const [city, setCity] = useState<City | null>(null);
  const { data, hourScores, summary, loading, error } = useForecast(source, city);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8">
      <Header demo={demo} onDemoChange={setDemo} />
      {demo && <StatusMessage kind="info">{t('app.demoBanner')}</StatusMessage>}
      <CitySearch source={source} onSelect={setCity} />
      {!city && <StatusMessage kind="info">{t('app.emptyPrompt')}</StatusMessage>}
      {loading && city && <StatusMessage kind="loading">{t('app.loading', { city: city.name })}</StatusMessage>}
      {error && <StatusMessage kind="error">{t('app.loadError', { message: errorText(error) })}</StatusMessage>}
      {data && summary && (
        <>
          <TrustSummary city={data.city} summary={summary} />
          <ForecastPanel forecast={data} hourScores={hourScores} />
        </>
      )}
    </main>
  );
}

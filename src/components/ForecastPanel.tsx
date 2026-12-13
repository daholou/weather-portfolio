import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { HourScore } from '../lib/agreement';
import { buildChartRows } from '../lib/chartData';
import { VARIABLE_UNITS, type MultiModelForecast, type Variable } from '../types/weather';
import { HourlyTable } from './HourlyTable';
import { SpreadChart } from './SpreadChart';
import { VariableTabs } from './VariableTabs';

interface Props {
  forecast: MultiModelForecast;
  hourScores: HourScore[];
}

export function ForecastPanel({ forecast, hourScores }: Props) {
  const { t } = useTranslation();
  const [variable, setVariable] = useState<Variable>('temperature');
  const rows = useMemo(() => buildChartRows(forecast.hours, hourScores, variable), [forecast, hourScores, variable]);
  const unit = VARIABLE_UNITS[variable];

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-medium">{t('chart.heading')}</h2>
        <VariableTabs value={variable} onChange={setVariable} />
      </div>
      <SpreadChart rows={rows} unit={unit} />
      <HourlyTable rows={rows} unit={unit} />
    </section>
  );
}

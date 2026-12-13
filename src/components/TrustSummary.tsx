import { useTranslation } from 'react-i18next';
import { useLanguage } from '../hooks/useLanguage';
import type { AgreementSummary } from '../lib/agreement';
import { countryName, formatDay, formatScore } from '../lib/format';
import type { City } from '../types/weather';
import { TrustBadge } from './TrustBadge';

interface Props {
  city: City;
  summary: AgreementSummary;
}

export function TrustSummary({ city, summary }: Props) {
  const { t } = useTranslation();
  const [language] = useLanguage();
  const place = `${city.name}, ${countryName(city, language)}`;
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-sm text-slate-600">{t('summary.outlook', { place, count: summary.days.length })}</h2>
          <p className="mt-1 text-5xl font-semibold tabular-nums">
            {formatScore(summary.overall)}
            <span className="text-xl font-normal text-slate-500">/100</span>
          </p>
        </div>
        <TrustBadge score={summary.overall} label={summary.label} size="lg" />
      </div>
      <ul className="mt-4 flex flex-wrap gap-2">
        {summary.days.map((d) => (
          <li key={d.date} className="rounded-md border border-slate-200 px-2.5 py-1.5">
            <div className="text-xs text-slate-500">{formatDay(d.date, language)}</div>
            <TrustBadge score={d.score} label={d.label} />
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-slate-500">
        {t('summary.explanation')}
        {summary.scoredHours === 0 && ` ${t('summary.noScoredHours')}`}
      </p>
    </section>
  );
}

import { useTranslation } from 'react-i18next';
import { useLanguage } from '../hooks/useLanguage';
import { trustLabel } from '../lib/agreement';
import type { ChartRow } from '../lib/chartData';
import { formatHour, formatScore, formatValue } from '../lib/format';
import { MODEL_IDS, MODEL_LABELS } from '../types/weather';

interface Props {
  rows: ChartRow[];
  unit: string;
}

/** Accessible table view of the chart data. */
export function HourlyTable({ rows, unit }: Props) {
  const { t } = useTranslation();
  const [language] = useLanguage();
  const cell = 'px-3 py-1.5 text-right';
  return (
    <details className="mt-4 text-sm">
      <summary className="cursor-pointer text-slate-600">{t('table.toggle')}</summary>
      <div className="mt-2 max-h-80 overflow-auto rounded-lg border border-slate-200">
        <table className="w-full text-left text-xs tabular-nums">
          <thead className="sticky top-0 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-3 py-2">{t('table.time')}</th>
              {MODEL_IDS.map((m) => (
                <th key={m} className="px-3 py-2 text-right">{MODEL_LABELS[m]}</th>
              ))}
              <th className="px-3 py-2 text-right">{t('table.spread')}</th>
              <th className="px-3 py-2 text-right">{t('table.score')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const label = trustLabel(r.score);
              return (
                <tr key={r.time} className="border-t border-slate-100">
                  <td className="px-3 py-1.5">{formatHour(r.time, language)}</td>
                  {MODEL_IDS.map((m) => (
                    <td key={m} className={cell}>{formatValue(r[m], unit, language)}</td>
                  ))}
                  <td className={cell}>{formatValue(r.spread, unit, language)}</td>
                  <td className={cell}>
                    {formatScore(r.score)} {label ? t(`trust.labels.${label}`) : ''}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </details>
  );
}

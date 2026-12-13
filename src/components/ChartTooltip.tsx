import { useTranslation } from 'react-i18next';
import { useLanguage } from '../hooks/useLanguage';
import { trustLabel } from '../lib/agreement';
import type { ChartRow } from '../lib/chartData';
import { formatHour, formatValue } from '../lib/format';
import { MODEL_IDS, MODEL_LABELS } from '../types/weather';
import { useChartTheme } from './theme';
import { TrustBadge } from './TrustBadge';

interface Props {
  row: ChartRow | undefined;
  unit: string;
}

export function ChartTooltip({ row, unit }: Props) {
  const { t } = useTranslation();
  const [language] = useLanguage();
  const { models } = useChartTheme();
  if (!row) return null;
  return (
    <div className="rounded-lg border border-line bg-surface p-3 text-xs shadow-md">
      <div className="mb-1.5 font-medium text-ink">{formatHour(row.time, language)}</div>
      <table>
        <tbody>
          {MODEL_IDS.map((m) => (
            <tr key={m}>
              <td className="pr-3 text-ink-muted">
                <span className="mr-1.5 inline-block h-0.5 w-3 align-middle" style={{ backgroundColor: models[m] }} />
                {MODEL_LABELS[m]}
              </td>
              <td className="text-right tabular-nums text-ink">{formatValue(row[m], unit, language)}</td>
            </tr>
          ))}
          <tr>
            <td className="pt-1 pr-3 text-ink-muted">{t('chart.spread')}</td>
            <td className="pt-1 text-right tabular-nums text-ink">{formatValue(row.spread, unit, language)}</td>
          </tr>
        </tbody>
      </table>
      <div className="mt-1.5 border-t border-line/60 pt-1.5">
        <TrustBadge score={row.score} label={trustLabel(row.score)} />
      </div>
    </div>
  );
}

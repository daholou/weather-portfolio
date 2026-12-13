import { trustLabel } from '../lib/agreement';
import type { ChartRow } from '../lib/chartData';
import { formatHour, formatValue } from '../lib/format';
import { MODEL_IDS, MODEL_LABELS } from '../types/weather';
import { MODEL_COLORS } from './theme';
import { TrustBadge } from './TrustBadge';

interface Props {
  row: ChartRow | undefined;
  unit: string;
}

export function ChartTooltip({ row, unit }: Props) {
  if (!row) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-md">
      <div className="mb-1.5 font-medium text-slate-900">{formatHour(row.time)}</div>
      <table>
        <tbody>
          {MODEL_IDS.map((m) => (
            <tr key={m}>
              <td className="pr-3 text-slate-600">
                <span className="mr-1.5 inline-block h-0.5 w-3 align-middle" style={{ backgroundColor: MODEL_COLORS[m] }} />
                {MODEL_LABELS[m]}
              </td>
              <td className="text-right tabular-nums text-slate-900">{formatValue(row[m], unit)}</td>
            </tr>
          ))}
          <tr>
            <td className="pt-1 pr-3 text-slate-600">Spread</td>
            <td className="pt-1 text-right tabular-nums text-slate-900">{formatValue(row.spread, unit)}</td>
          </tr>
        </tbody>
      </table>
      <div className="mt-1.5 border-t border-slate-100 pt-1.5">
        <TrustBadge score={row.score} label={trustLabel(row.score)} />
      </div>
    </div>
  );
}

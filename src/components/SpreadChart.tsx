import { Area, Bar, CartesianGrid, Cell, ComposedChart, BarChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { trustLabel } from '../lib/agreement';
import type { ChartRow } from '../lib/chartData';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../hooks/useLanguage';
import { formatDay } from '../lib/format';
import { MODEL_IDS, MODEL_LABELS } from '../types/weather';
import { ChartTooltip } from './ChartTooltip';
import { useChartTheme } from './theme';

interface Props {
  rows: ChartRow[];
  unit: string;
}

export function SpreadChart({ rows, unit }: Props) {
  const { t } = useTranslation();
  const [language] = useLanguage();
  const { models, trust, ink } = useChartTheme();
  const axisProps = { stroke: ink.axis, tick: { fill: ink.text, fontSize: 11 }, tickLine: false } as const;
  const dayTicks = rows.filter((r) => r.time.endsWith('T00:00')).map((r) => r.time);
  // Both charts share hover through syncId; only the main chart shows the tooltip box.
  const tooltip = (showBox: boolean) => (
    <Tooltip
      // Line chart: a vertical rule. Bar strip: a highlight bar in the theme's axis color.
      cursor={showBox ? { stroke: ink.axis } : { fill: ink.axis, fillOpacity: 0.6, stroke: 'none' }}
      content={({ active, payload }) =>
        active && showBox ? <ChartTooltip row={payload?.[0]?.payload as ChartRow | undefined} unit={unit} /> : null
      }
    />
  );
  const xAxis = (hide: boolean) => (
    <XAxis dataKey="time" ticks={dayTicks} tickFormatter={(time: string) => formatDay(time, language)} hide={hide} {...axisProps} />
  );

  return (
    <figure>
      <ul className="mb-2 flex flex-wrap gap-4 text-xs text-ink-muted">
        {MODEL_IDS.map((m) => (
          <li key={m} className="flex items-center gap-1.5">
            <span className="h-0.5 w-4" style={{ backgroundColor: models[m] }} />
            {MODEL_LABELS[m]}
          </li>
        ))}
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-4 rounded-sm bg-ink/10" />
          {t('chart.bandLegend')}
        </li>
      </ul>
      <div className="h-72">
        <ResponsiveContainer>
          <ComposedChart data={rows} syncId="trust" margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={ink.grid} vertical={false} />
            {xAxis(true)}
            <YAxis width={48} unit={` ${unit}`} {...axisProps} axisLine={false} />
            {tooltip(true)}
            <Area dataKey="band" stroke="none" fill={ink.band} fillOpacity={ink.bandOpacity} isAnimationActive={false} />
            {MODEL_IDS.map((m) => (
              <Line
                key={m}
                dataKey={m}
                stroke={models[m]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, stroke: ink.surface, strokeWidth: 2 }}
                isAnimationActive={false}
              />
            ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="h-16">
        <ResponsiveContainer>
          <BarChart data={rows} syncId="trust" barCategoryGap={0} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
            {xAxis(false)}
            <YAxis width={48} domain={[0, 100]} ticks={[0, 100]} {...axisProps} axisLine={false} />
            {tooltip(false)}
            <Bar dataKey="score" isAnimationActive={false}>
              {rows.map((r) => {
                const label = trustLabel(r.score);
                return <Cell key={r.time} fill={label ? trust[label] : ink.axis} />;
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="mt-1 text-xs text-ink-subtle">
        {t('chart.caption')}
      </figcaption>
    </figure>
  );
}

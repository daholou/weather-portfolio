import { MODEL_IDS, type HourlyPoint, type ModelId, type Variable } from '../types/weather';
import type { HourScore } from './agreement';
import { present } from './stats';

export type ChartRow = Record<ModelId, number | null> & {
  time: string;
  band: [number, number] | null;
  spread: number | null;
  score: number | null;
};

/** One row per hour for the selected variable: model values, min–max band and hourly score. */
export function buildChartRows(
  hours: readonly HourlyPoint[],
  scores: readonly HourScore[],
  variable: Variable,
): ChartRow[] {
  return hours.map((h, i) => {
    const byModel = Object.fromEntries(MODEL_IDS.map((m) => [m, h.values[m][variable]])) as Record<
      ModelId,
      number | null
    >;
    const vals = present(Object.values(byModel));
    const band: [number, number] | null = vals.length >= 2 ? [Math.min(...vals), Math.max(...vals)] : null;
    return {
      time: h.time,
      ...byModel,
      band,
      spread: band ? band[1] - band[0] : null,
      score: scores[i]?.score ?? null,
    };
  });
}

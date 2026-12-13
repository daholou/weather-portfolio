import { MODEL_IDS, VARIABLES, type HourlyPoint, type Variable } from '../types/weather';
import { clamp, mean, present, spread } from './stats';

export const AGREEMENT_CONFIG = {
  thresholds: {
    temperature: { good: 1, bad: 6 },
    precipitation: { good: 0.2, bad: 3 },
    wind: { good: 3, bad: 20 },
  } satisfies Record<Variable, { good: number; bad: number }>,
  weights: { temperature: 0.4, precipitation: 0.35, wind: 0.25 } satisfies Record<Variable, number>,
  rainThreshold: 0.1,
  rainDisagreementCap: 50,
  minModels: 2,
  labels: { high: 75, medium: 50 },
} as const;

export type TrustLabel = 'High' | 'Medium' | 'Low';

export interface HourScore {
  time: string;
  score: number | null;
  variables: Record<Variable, number | null>;
  spreads: Record<Variable, number | null>;
}

export interface DayScore {
  date: string;
  score: number | null;
  label: TrustLabel | null;
}

export interface AgreementSummary {
  overall: number | null;
  label: TrustLabel | null;
  days: DayScore[];
  scoredHours: number;
}

/** Maps a spread to 0–100: 100 at or below `good`, 0 at or above `bad`. */
export function spreadToScore(spreadValue: number, good: number, bad: number): number {
  return clamp(100 * (1 - (spreadValue - good) / (bad - good)), 0, 100);
}

/** Agreement for one variable at one hour, or null if fewer than `minModels` values exist. */
export function scoreVariable(variable: Variable, values: readonly (number | null)[]): number | null {
  const vals = present(values);
  if (vals.length < AGREEMENT_CONFIG.minModels) return null;
  const { good, bad } = AGREEMENT_CONFIG.thresholds[variable];
  let score = spreadToScore(spread(vals)!, good, bad);
  if (variable === 'precipitation') {
    const wet = vals.filter((v) => v >= AGREEMENT_CONFIG.rainThreshold).length;
    if (wet > 0 && wet < vals.length) score = Math.min(score, AGREEMENT_CONFIG.rainDisagreementCap);
  }
  return score;
}

/** Weighted mean of the variable scores present, with weights rescaled to those variables. */
export function combineScores(scores: Record<Variable, number | null>): number | null {
  let total = 0;
  let weightSum = 0;
  for (const v of VARIABLES) {
    const s = scores[v];
    if (s === null) continue;
    total += s * AGREEMENT_CONFIG.weights[v];
    weightSum += AGREEMENT_CONFIG.weights[v];
  }
  return weightSum === 0 ? null : total / weightSum;
}

export function scoreHour(hour: HourlyPoint): HourScore {
  const variables = {} as Record<Variable, number | null>;
  const spreads = {} as Record<Variable, number | null>;
  for (const v of VARIABLES) {
    const vals = MODEL_IDS.map((m) => hour.values[m][v]);
    variables[v] = scoreVariable(v, vals);
    const p = present(vals);
    spreads[v] = p.length >= AGREEMENT_CONFIG.minModels ? spread(p) : null;
  }
  return { time: hour.time, score: combineScores(variables), variables, spreads };
}

export function scoreHours(hours: readonly HourlyPoint[]): HourScore[] {
  return hours.map(scoreHour);
}

export function trustLabel(score: number | null): TrustLabel | null {
  if (score === null) return null;
  if (score >= AGREEMENT_CONFIG.labels.high) return 'High';
  if (score >= AGREEMENT_CONFIG.labels.medium) return 'Medium';
  return 'Low';
}

export function summarize(scores: readonly HourScore[]): AgreementSummary {
  const byDay = new Map<string, number[]>();
  const all: number[] = [];
  for (const h of scores) {
    const date = h.time.slice(0, 10);
    if (!byDay.has(date)) byDay.set(date, []);
    if (h.score === null) continue;
    byDay.get(date)!.push(h.score);
    all.push(h.score);
  }
  const days = [...byDay].map(([date, vals]) => {
    const score = mean(vals);
    return { date, score, label: trustLabel(score) };
  });
  const overall = mean(all);
  return { overall, label: trustLabel(overall), days, scoredHours: all.length };
}

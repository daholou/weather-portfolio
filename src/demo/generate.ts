import { MODEL_IDS, type City, type HourlyPoint, type ModelId, type ModelValues } from '../types/weather';
import { gaussian, hashString, mulberry32 } from './prng';

export const DEMO_REF_DATE = '2026-01-01T00:00';
export const DEMO_HOURS = 7 * 24;

const round1 = (n: number) => Math.round(n * 10) / 10;

function addHours(isoLocal: string, hours: number): string {
  const t = Date.parse(`${isoLocal}:00Z`) + hours * 3_600_000;
  return new Date(t).toISOString().slice(0, 16);
}

/** Deterministic multi-model forecast whose models drift apart with lead time. */
export function generateForecast(city: City, refDate = DEMO_REF_DATE): HourlyPoint[] {
  const rand = mulberry32(hashString(`${city.name}|${refDate}`));
  const baseTemp = 25 - Math.abs(city.latitude) * 0.4 + gaussian(rand) * 2;
  const dailyAmp = 3 + rand() * 4;
  const baseWind = 8 + rand() * 14;
  const rainEvents = Array.from({ length: 2 + Math.floor(rand() * 3) }, () => ({
    center: Math.floor(rand() * DEMO_HOURS),
    width: 3 + rand() * 8,
    peak: 0.5 + rand() * 3,
  }));
  const bias = Object.fromEntries(
    MODEL_IDS.map((m) => [m, { temp: gaussian(rand) * 0.6, wind: gaussian(rand) * 2, rain: 0.7 + rand() * 0.6 }]),
  ) as Record<ModelId, { temp: number; wind: number; rain: number }>;

  // Model errors evolve as smooth random walks (AR(1)), like real forecast error.
  const err = Object.fromEntries(MODEL_IDS.map((m) => [m, { temp: 0, wind: 0, rain: 0 }])) as Record<
    ModelId,
    { temp: number; wind: number; rain: number }
  >;
  const step = (prev: number, scale: number) => 0.9 * prev + gaussian(rand) * scale * 0.45;

  return Array.from({ length: DEMO_HOURS }, (_, h) => {
    const lead = h / 24; // days ahead
    const drift = 0.25 + lead * 0.45; // uncertainty grows with lead time
    const temp = baseTemp + dailyAmp * Math.sin((2 * Math.PI * (h - 9)) / 24) + Math.sin(h / 40) * 2;
    const wind = baseWind + 5 * Math.sin(h / 17);
    const rain = rainEvents.reduce((s, e) => s + e.peak * Math.exp(-(((h - e.center) / e.width) ** 2)), 0);

    const values = {} as Record<ModelId, ModelValues>;
    for (const m of MODEL_IDS) {
      const b = bias[m];
      const e = err[m];
      e.temp = step(e.temp, drift);
      e.wind = step(e.wind, 2 * drift);
      e.rain = step(e.rain, 0.15 * drift);
      values[m] = {
        temperature: round1(temp + b.temp * (1 + lead) + e.temp),
        precipitation: Math.max(0, round1(rain * b.rain + e.rain)),
        wind: Math.max(0, round1(wind + b.wind * (1 + lead / 2) + e.wind)),
      };
    }
    return { time: addHours(refDate, h), values };
  });
}

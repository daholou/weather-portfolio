import {
  MODEL_IDS,
  VARIABLES,
  type City,
  type ModelId,
  type ModelValues,
  type MultiModelForecast,
  type Variable,
} from '../types/weather';
import { getJson } from './http';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export const OPEN_METEO_MODELS: Record<ModelId, string> = {
  ecmwf: 'ecmwf_ifs025',
  icon: 'icon_seamless',
  gfs: 'gfs_seamless',
};

export const OPEN_METEO_VARIABLES: Record<Variable, string> = {
  temperature: 'temperature_2m',
  precipitation: 'precipitation',
  wind: 'wind_speed_10m',
};

export const FORECAST_DAYS = 7;

export function buildForecastUrl(city: City): string {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    hourly: VARIABLES.map((v) => OPEN_METEO_VARIABLES[v]).join(','),
    models: MODEL_IDS.map((m) => OPEN_METEO_MODELS[m]).join(','),
    forecast_days: String(FORECAST_DAYS),
    timezone: 'auto',
    wind_speed_unit: 'kmh',
  });
  return `${FORECAST_URL}?${params}`;
}

type RawHourly = Record<string, unknown[] | undefined> & { time?: string[] };

function toNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** Maps Open-Meteo's model-suffixed hourly arrays (e.g. `temperature_2m_icon_seamless`) to app types. */
export function mapForecast(raw: unknown, city: City): MultiModelForecast {
  const hourly = (raw as { hourly?: RawHourly } | null)?.hourly;
  const times = Array.isArray(hourly?.time) ? hourly.time : [];
  const hours = times.map((time, i) => {
    const values = {} as Record<ModelId, ModelValues>;
    for (const m of MODEL_IDS) {
      const mv = {} as ModelValues;
      for (const v of VARIABLES) {
        const series = hourly?.[`${OPEN_METEO_VARIABLES[v]}_${OPEN_METEO_MODELS[m]}`];
        mv[v] = Array.isArray(series) ? toNumber(series[i]) : null;
      }
      values[m] = mv;
    }
    return { time, values };
  });
  return { city, hours };
}

export async function getForecast(city: City, signal?: AbortSignal): Promise<MultiModelForecast> {
  return mapForecast(await getJson(buildForecastUrl(city), signal), city);
}

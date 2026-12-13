import type { Language } from '../lib/language';

export type ModelId = 'ecmwf' | 'icon' | 'gfs';
export type Variable = 'temperature' | 'precipitation' | 'wind';

export const MODEL_IDS: readonly ModelId[] = ['ecmwf', 'icon', 'gfs'];
export const VARIABLES: readonly Variable[] = ['temperature', 'precipitation', 'wind'];

export const MODEL_LABELS: Record<ModelId, string> = {
  ecmwf: 'ECMWF IFS',
  icon: 'DWD ICON',
  gfs: 'NOAA GFS',
};

export const VARIABLE_UNITS: Record<Variable, string> = {
  temperature: '°C',
  precipitation: 'mm',
  wind: 'km/h',
};

export interface City {
  id: number;
  name: string;
  country: string;
  /** ISO 3166-1 alpha-2, used to show the country name in the UI language. */
  countryCode?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export type ModelValues = Record<Variable, number | null>;

export interface HourlyPoint {
  /** Local time at the city, ISO without offset, e.g. "2026-01-01T13:00". */
  time: string;
  values: Record<ModelId, ModelValues>;
}

export interface MultiModelForecast {
  city: City;
  hours: HourlyPoint[];
}

export interface SearchOptions {
  language?: Language;
  signal?: AbortSignal;
}

export interface WeatherSource {
  searchCities(query: string, options?: SearchOptions): Promise<City[]>;
  getForecast(city: City, signal?: AbortSignal): Promise<MultiModelForecast>;
}

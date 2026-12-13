export type ModelId = 'ecmwf' | 'icon' | 'gfs';
export type Variable = 'temperature' | 'precipitation' | 'wind';

export const MODEL_IDS: readonly ModelId[] = ['ecmwf', 'icon', 'gfs'];
export const VARIABLES: readonly Variable[] = ['temperature', 'precipitation', 'wind'];

export const MODEL_LABELS: Record<ModelId, string> = {
  ecmwf: 'ECMWF IFS',
  icon: 'DWD ICON',
  gfs: 'NOAA GFS',
};

export const VARIABLE_META: Record<Variable, { label: string; unit: string }> = {
  temperature: { label: 'Temperature', unit: '°C' },
  precipitation: { label: 'Precipitation', unit: 'mm' },
  wind: { label: 'Wind', unit: 'km/h' },
};

export interface City {
  id: number;
  name: string;
  country: string;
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

export interface WeatherSource {
  searchCities(query: string, signal?: AbortSignal): Promise<City[]>;
  getForecast(city: City, signal?: AbortSignal): Promise<MultiModelForecast>;
}

import type { WeatherSource } from '../types/weather';
import { searchDemoCities } from './cities';
import { generateForecast } from './generate';

/** Offline source: no network, deterministic output. */
export const demoSource: WeatherSource = {
  async searchCities(query) {
    return searchDemoCities(query);
  },
  async getForecast(city) {
    return { city, hours: generateForecast(city) };
  },
};

import type { WeatherSource } from '../types/weather';
import { getForecast } from './forecast';
import { searchCities } from './geocoding';

export const liveSource: WeatherSource = { searchCities, getForecast };

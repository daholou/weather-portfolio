import { liveSource } from '../api/liveSource';
import { demoSource } from '../demo/demoSource';
import type { WeatherSource } from '../types/weather';

export function useWeatherSource(demo: boolean): WeatherSource {
  return demo ? demoSource : liveSource;
}

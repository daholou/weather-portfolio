import { useTheme } from '../hooks/useTheme';
import type { TrustLabel } from '../lib/agreement';
import type { Theme } from '../lib/theme';
import type { ModelId } from '../types/weather';

export interface ChartTheme {
  /** Categorical slots 1–3 of the dataviz palette; validated all-pairs (CVD) against each mode's surface. */
  models: Record<ModelId, string>;
  /** Status palette: agreement level is a state, so it uses status colors, always beside a label. */
  trust: Record<TrustLabel, string>;
  ink: { text: string; grid: string; axis: string; band: string; bandOpacity: number; surface: string };
}

const TRUST: Record<TrustLabel, string> = { High: '#0aac23', Medium: '#fbb315', Low: '#dc3c3d' };

export const CHART_THEMES: Record<Theme, ChartTheme> = {
  light: {
    models: { ecmwf: '#257de0', icon: '#f47230', gfs: '#00b894' },
    trust: TRUST,
    ink: { text: '#666666', grid: '#e7e7e7', axis: '#c2c2c2', band: '#191919', bandOpacity: 0.1, surface: '#ffffff' },
  },
  dark: {
    models: { ecmwf: '#338ced', icon: '#e76624', gfs: '#00a888' },
    trust: TRUST,
    // surface = --color-surface in dark mode (src/index.css)
    ink: { text: '#9c9c9c', grid: '#303030', axis: '#474747', band: '#efefef', bandOpacity: 0.12, surface: '#131a26' },
  },
};

export function useChartTheme(): ChartTheme {
  return CHART_THEMES[useTheme().theme];
}

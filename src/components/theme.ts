import type { TrustLabel } from '../lib/agreement';
import type { ModelId } from '../types/weather';

/** Categorical slots 1–3 of the validated dataviz palette (all-pairs CVD safe). */
export const MODEL_COLORS: Record<ModelId, string> = {
  ecmwf: '#257de0',
  icon: '#f47230',
  gfs: '#00b894',
};

/** Status palette: agreement level is a state, so it uses status colors, always beside a label. */
export const TRUST_COLORS: Record<TrustLabel, string> = {
  High: '#0aac23',
  Medium: '#fbb315',
  Low: '#dc3c3d',
};

export const CHART_INK = {
  text: '#666666',
  grid: '#e7e7e7',
  axis: '#c2c2c2',
  band: '#191919',
};

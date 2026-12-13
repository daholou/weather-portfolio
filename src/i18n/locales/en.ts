export const en = {
  app: {
    title: 'Forecast Trust Meter',
    subtitle: 'How closely ECMWF, DWD ICON and NOAA GFS agree, hour by hour.',
    demoBanner: 'Demo Mode: seeded sample data, no network requests. Try Paris, Berlin, New York, Tokyo or Cotonou.',
    emptyPrompt: 'Search for a city to compare the three forecast models.',
    loading: 'Loading forecasts for {{city}}…',
    loadError: "Couldn't load the forecast: {{message}}",
  },
  controls: {
    demoMode: 'Demo Mode',
    language: 'Language',
  },
  theme: {
    label: 'Theme',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
  },
  search: {
    label: 'Search a city',
    placeholder: 'Search a city…',
    searching: 'Searching…',
    noResults: 'No matching city.',
  },
  summary: {
    outlook_one: '{{place}} · next {{count}} day',
    outlook_other: '{{place}} · next {{count}} days',
    explanation: 'Agreement score: 100 means the three models match closely; 0 means they diverge widely.',
    noScoredHours: 'No hour had at least two models reporting.',
  },
  trust: {
    labels: { High: 'High', Medium: 'Medium', Low: 'Low' },
    noData: 'No data',
  },
  variables: {
    label: 'Variable',
    temperature: 'Temperature',
    precipitation: 'Precipitation',
    wind: 'Wind',
  },
  chart: {
    heading: 'Model spread',
    bandLegend: 'Model spread (min–max)',
    caption: 'Bottom strip: hourly agreement score (0–100), colored High / Medium / Low.',
    spread: 'Spread',
  },
  table: {
    toggle: 'Show data table',
    time: 'Time',
    spread: 'Spread',
    score: 'Score',
  },
  errors: {
    request: 'Open-Meteo request failed ({{status}}): {{reason}}',
    network: 'Network error: check your connection and try again.',
    generic: 'Something went wrong.',
  },
} as const;

type DeepStrings<T> = { [K in keyof T]: T[K] extends string ? string : DeepStrings<T[K]> };

/** Shape every locale must match exactly: same keys as English, any string values. */
export type Translations = DeepStrings<typeof en>;

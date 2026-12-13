# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

- **React + TypeScript** (strict mode), bundled with **Vite**
- **Tailwind CSS** for all styling (no separate CSS files except the Tailwind entry)
- **Vitest** (+ React Testing Library for any component tests)
- **Recharts** for charts
- **Open-Meteo APIs** for weather data: free and keyless. Never add API keys, `.env` secrets or a backend proxy for weather data.

The app is the **Forecast Trust Meter**: for a searched city it compares the hourly forecasts of ECMWF IFS, DWD ICON and NOAA GFS and scores how closely they agree (0–100).

## Commands

```bash
npm install              # install dependencies
npm run dev              # start the Vite dev server
npm run build            # type-check (tsc -b) and build for production
npm run preview          # serve the production build locally
npm run lint             # ESLint
npm test                 # run all tests once (vitest run)
npx vitest run src/lib/scoring.test.ts   # run a single test file
npx vitest run -t "scores rain"          # run tests whose name matches
```

## Architecture

```
src/
  api/          # Open-Meteo fetchers: build URLs, fetch, map raw JSON to app types
  demo/         # seeded demo data generators (no network)
  lib/          # pure logic: scoring, unit conversion, formatting, aggregation
  hooks/        # React hooks that pick the data source (live or demo) and expose state
  components/   # presentational UI components
  types/        # shared TypeScript types
```

- **Data flow:** components → hooks → a data source (`api/` or `demo/`) → `lib/` for derived values. Components never call `fetch` directly.
- **Open-Meteo endpoints** (no key):
  - Forecast: `https://api.open-meteo.com/v1/forecast`
  - Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
  - Historical: `https://archive-api.open-meteo.com/v1/archive`
  - Air quality: `https://air-quality-api.open-meteo.com/v1/air-quality`
- Map raw API responses to typed domain objects in `api/`, so the rest of the app never depends on Open-Meteo's response shape.
- **Multi-model request:** one forecast call with `models=ecmwf_ifs025,icon_seamless,gfs_seamless`. Open-Meteo returns each series with a model suffix (e.g. `temperature_2m_icon_seamless`); `mapForecast` in `src/api/forecast.ts` turns these into `HourlyPoint.values[model][variable]`, with `null` for missing values.
- **Sources:** `WeatherSource` (`src/types/weather.ts`) is implemented by `liveSource` (`src/api/liveSource.ts`) and `demoSource` (`src/demo/demoSource.ts`). `useWeatherSource(demo)` picks one; `useCitySearch` and `useForecast` take the source as an argument.
- **Scoring** (`src/lib/agreement.ts`): per hour and variable, spread = max − min across models that have a value (fewer than 2 → `null`). The spread maps linearly to 100 at the "good" threshold and 0 at the "bad" one. Precipitation is capped at 50 when models disagree on rain vs. no rain. The hourly score is a weighted mean (temperature 0.4, precipitation 0.35, wind 0.25), rescaled to the variables present. `summarize` gives overall and per-day means and High (≥ 75) / Medium (≥ 50) / Low labels. All thresholds and weights live in `AGREEMENT_CONFIG`.
- **Chart colors** (`src/components/theme.ts`): the models use categorical slots 1–3 of the validated dataviz palette; agreement levels use status colors and always appear next to a text label. The chart has a legend, a tooltip and a data-table view.
- Handle loading, error and empty states explicitly. API failures must show a readable message, not a blank screen.

## Rules

### Demo Mode

- The app has a visible **Demo Mode toggle**. When it is on, the app makes **no network requests** and uses data from `src/demo/`.
- Demo data is **seeded and deterministic**: use a small seeded PRNG (e.g. mulberry32), so the same seed always gives the same output. Never use `Math.random()` or the current date in demo generators. Take a fixed reference date or pass one in.
- Demo data must match the same TypeScript types as live data, so every screen works identically in both modes.
- The demo and live sources share one interface (e.g. `WeatherSource`). Hooks choose the source; components don't know which mode is active, except the toggle itself.
- Persist the toggle in `localStorage`, and allow `?demo=1` in the URL to force it on.

### Tests

- Unit-test all scoring and data logic: everything in `src/lib/`, the response mappers in `src/api/` and the generators in `src/demo/`.
- Put tests next to the code as `*.test.ts`.
- Tests for `lib/` are pure: no network, no timers, no DOM. Test `api/` mappers with fixture JSON, not live calls.
- Cover edge cases: missing or null fields, extreme values, boundaries of scoring thresholds and empty arrays.
- Add a test that checks the demo generator is deterministic (same seed → same output).

### Components

- Keep components small and focused: roughly under 100 lines, one responsibility each. Split them when they grow.
- Components are mostly presentational. Move logic into `lib/` (pure functions) or `hooks/`.
- Use typed props, no `any`. Use function components and hooks only.
- Style with Tailwind utility classes. Extract a component rather than repeating long class strings.

### Definition of done

Before finishing any feature, run **both** commands and make sure they pass:

```bash
npm run build
npm test
```

Fix any type errors, build failures or failing tests before reporting the work as done. If something can't be fixed, say so plainly and include the output. Update this file if the feature changes commands or architecture.

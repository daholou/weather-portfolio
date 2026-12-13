# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

- **React + TypeScript** (strict mode), bundled with **Vite**
- **Tailwind CSS** for all styling (no separate CSS files except the Tailwind entry)
- **Vitest** (+ React Testing Library for any component tests)
- **Recharts** for charts
- **i18next + react-i18next** for the English/French interface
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
npx vitest run src/lib/agreement.test.ts # run a single test file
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
  i18n/         # i18next setup and the en/fr translation files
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
- **Chart colors** (`src/components/theme.ts`): `CHART_THEMES` holds one palette per theme. The models use categorical slots 1–3 of the validated dataviz palette (its light and dark columns); agreement levels use status colors and always appear next to a text label. Components get the palette from `useChartTheme()`. The chart has a legend, a tooltip and a data-table view.
- **Theme** (light / dark / system):
  - Rules live in `src/lib/theme.ts`: `resolveInitialPreference` checks `?theme=`, then `localStorage` (`trust-meter:theme`), else `'system'`; `resolveTheme` turns a preference into the theme to show.
  - `useTheme()` (`src/hooks/useTheme.ts`) is a shared store. It toggles `.dark` on `<html>`, updates `<meta name="theme-color">`, saves the choice and follows OS changes while on System.
  - An inline script in `index.html` applies `.dark` before first paint so there is no flash. It duplicates the rules in `lib/theme.ts`; `src/lib/theme.test.ts` runs it against every case and fails if the two drift apart.
  - Colors are semantic tokens defined in `src/index.css` (`@theme`, with `.dark` overrides): `page`, `surface`, `surface-muted`, `surface-raised`, `ink`, `ink-muted`, `ink-subtle`, `line`, `line-strong`, `accent`, `accent-soft`, `on-accent`, `danger-*`.
- **Languages** (`src/i18n/`): `locales/en.ts` is the source of truth. `locales/fr.ts` must match its keys exactly (`satisfies Translations`, so a missing or extra key fails `tsc`). `i18next.d.ts` types `t()` keys. The starting language is chosen by `resolveInitialLanguage` (`src/lib/language.ts`): `?lang=` in the URL, then `localStorage` (`trust-meter:lang`), then the browser language, else English. `useLanguage()` switches and saves it; the `languageChanged` handler in `src/i18n/index.ts` keeps `<html lang>` and `document.title` in sync. City search sends the UI language to Open-Meteo geocoding; country names come from `Intl.DisplayNames` via `countryName()` when a `countryCode` is known.
- **Errors** are stored as `ErrorInfo` (`src/lib/errors.ts`: a translation key plus parameters), not as English text. `useErrorText()` renders them in the current language.
- Handle loading, error and empty states explicitly. API failures must show a readable message, not a blank screen.

## Rules

### Demo Mode

- The app has a visible **Demo Mode toggle**. When it is on, the app makes **no network requests** and uses data from `src/demo/`.
- Demo data is **seeded and deterministic**: use a small seeded PRNG (e.g. mulberry32), so the same seed always gives the same output. Never use `Math.random()` or the current date in demo generators. Take a fixed reference date or pass one in.
- Demo data must match the same TypeScript types as live data, so every screen works identically in both modes.
- The demo and live sources share one interface (e.g. `WeatherSource`). Hooks choose the source; components don't know which mode is active, except the toggle itself.
- Persist the toggle in `localStorage`, and allow `?demo=1` in the URL to force it on.

### Languages (EN/FR)

**Every piece of text a user can see or hear is translated, in both languages, in the same change that adds it.** That covers:
- visible text
- `placeholder`, `aria-label`, `title` and `alt`
- chart legends, axis labels, tooltips and captions
- table headers
- empty, loading and error messages
- `document.title`

There are no exceptions for "temporary" or "just a label" text.

How to add text:
1. Add the key to `src/i18n/locales/en.ts`, grouped by feature (`chart.*`, `search.*`, …), with a name that says what the text is for, not what it says.
2. Add the same key to `src/i18n/locales/fr.ts` with a real French translation. Never copy the English text or leave a TODO. If you are unsure of the wording, write your best translation and tell the user so they can review it.
3. Render it with `t('key')` from `useTranslation()`. For a value inside a sentence, use `{{placeholders}}` (`t('app.loading', { city })`) instead of joining strings, because word order differs between languages. For counts, use plural keys (`key_one` / `key_other`) with `count`.

Where text must not live:
- **Components:** never write English or French literals in JSX.
- **`lib/`, `api/`, `hooks/` and `demo/`:** never return user-facing sentences from these folders. Return data or a translation key with its parameters, and let the component translate it. `ErrorInfo` in `src/lib/errors.ts` is the pattern to copy.
- **Strings passed to libraries** must also be translated, for example a Recharts `name` or `label` prop, or text built in a `tickFormatter`.

What is checked, and what isn't:
- `npm run build` fails if a key is missing from `fr.ts` or if `t()` uses a key that doesn't exist.
- `src/i18n/locales.test.ts` fails if the two files have different keys or `{{placeholders}}`, or if a string is empty.
- The `i18next/no-literal-string` lint rule flags JSX text and the props `placeholder`, `aria-label`, `title`, `alt` and `label`, but only in `src/components/` and `src/App.tsx`.
- No check catches text built in `lib/`, `hooks/` or `api/`, or text in other props. Review those by hand. If you add a new text-bearing prop or a new UI folder, extend the rule in `eslint.config.js`.
- Never turn the rule off with an `eslint-disable` comment to get past a literal. Translate the text instead. For a technical string the rule flags by mistake, narrow the rule's `include` patterns.
- Format dates, numbers and country names with `src/lib/format.ts`, passing the current language from `useLanguage()`. Never build weekday names or decimal separators by hand.
- Internal values stay in English and are translated at display time: `TrustLabel` (`'High' | 'Medium' | 'Low'`) is a key into `TRUST_COLORS` and `trust.labels.*`. Model names and units are not translated.

### Tests

- Unit-test all scoring and data logic: everything in `src/lib/`, the response mappers in `src/api/` and the generators in `src/demo/`.
- Put tests next to the code as `*.test.ts`.
- Tests for `lib/` are pure: no network, no timers, no DOM. Test `api/` mappers with fixture JSON, not live calls.
- Cover edge cases: missing or null fields, extreme values, boundaries of scoring thresholds and empty arrays.
- Add a test that checks the demo generator is deterministic (same seed → same output).

### Theme (light/dark)

- **Every new UI element must look right in both themes.** Use the semantic color classes (`bg-surface`, `text-ink-muted`, `border-line`, `bg-accent`, …). Never use raw palette classes such as `bg-white`, `text-slate-600` or `border-gray-200`, and don't add `dark:` variants as a workaround. If no token fits, add one to `src/index.css` with both a light and a `.dark` value.
- Dark text colors must keep at least 4.5:1 contrast on the surface they sit on.
- **Chart and inline-style colors** (anything passed as a prop or `style`, such as Recharts `stroke` or `fill`) come from `useChartTheme()`, never as hex values in a component. A new chart color needs a value for both themes in `CHART_THEMES`. Run the dataviz validator for each mode against that mode's surface (`--mode light --surface #ffffff` and `--mode dark --surface #131a26`) before using it.
- Recharts adds default colors of its own (cursor, outlines, active dots). Override them with theme colors and check them in dark mode.
- Reuse `Card` (`src/components/Card.tsx`) for panels and `segmentGroup` / `segmentButton()` (`src/components/ui.ts`) for segmented controls instead of copying their class strings.
- If you change the theme rules or the storage key, update `lib/theme.ts` and the inline script in `index.html` together. The theme test will fail otherwise.

### Components

- Keep components small and focused: roughly under 100 lines, one responsibility each. Split them when they grow.
- Components are mostly presentational. Move logic into `lib/` (pure functions) or `hooks/`.
- Use typed props, no `any`. Use function components and hooks only.
- Components get all their text from `t()`, as described in Languages (EN/FR) above. A new component isn't finished until its text is in both `en.ts` and `fr.ts`.
- Style with Tailwind utility classes. Extract a component rather than repeating long class strings.

### Definition of done

Before finishing any feature, run these commands and make sure they pass:

```bash
npm run build
npm test
npm run lint
```

If the feature adds or changes any text, also check it in the running app with the language set to FR, using `?lang=fr`. Every new string must appear in French, and French text, which is often longer, must not overflow or wrap badly.

If the feature adds or changes any UI, also check it with `?theme=dark` and `?theme=light`. Nothing should stay white or unreadable in dark mode, including hover states and tooltips.

Fix any type errors, build failures, failing tests or lint errors before reporting the work as done. List any new French strings you were unsure about so the user can review them. If something can't be fixed, say so plainly and include the output. Update this file if the feature changes commands or architecture.

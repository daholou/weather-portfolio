# Forecast Trust Meter

How much should you trust a weather forecast? When independent models agree, the forecast is more likely to hold. This app compares the hourly forecasts of **ECMWF IFS**, **DWD ICON** and **NOAA GFS** for any city, and scores their agreement from 0 to 100, hour by hour and day by day.

- City search and forecasts come from [Open-Meteo](https://open-meteo.com/). No API key is needed.
- The chart shows each model's line and the min–max spread for temperature, precipitation or wind, with an hourly agreement strip below it.
- **Demo Mode** uses seeded, repeatable sample data and makes no network requests. Turn it on with the toggle or with `?demo=1` in the URL.
- **English and French**: switch with the EN | FR control, or with `?lang=fr` / `?lang=en` in the URL. The choice is remembered, and dates, numbers and country names follow the language.
- **Light, dark or system theme**: pick one with the sun / moon / screen control, or with `?theme=dark` / `?theme=light` / `?theme=system` in the URL. System is the default and follows your OS live. The chart colors are adjusted for each theme so they stay readable and colorblind-safe.

Built with React, TypeScript, Vite, Tailwind CSS, Recharts, i18next and Vitest.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests
npm run build    # type-check and production build
```

# Ski Forecast App — Plan

A small ski forecast web page in the style of OpenSnow. It covers resorts in **Colorado, Idaho and California**.
Keep it simple: three static files, no build step, no backend, no API keys.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page layout: header, powder monitor, resort grid, resort detail panel |
| `style.css` | Styling |
| `app.js` | Resort list (with SNOTEL station and report links), data fetching, model averaging, rendering, chart |

The only outside library is Chart.js 4.4.1 from cdnjs, used for the snow chart.

## Data source: averaging several weather services

[Open-Meteo](https://open-meteo.com) is free, needs no key, and lets a browser call it directly.
One request can fetch forecasts from several weather services' models at once:

| Model | Service |
|---|---|
| `gfs_seamless` | NOAA (USA) |
| `ecmwf_ifs025` | ECMWF (Europe) |
| `icon_seamless` | DWD (Germany) |
| `gem_seamless` | Environment Canada |

- **One request** fetches every resort (comma-separated lat/lon/elevation), with `forecast_days=10`, `past_days=1` and `timezone=auto`.
- Hourly variables: `temperature_2m` (°F), `apparent_temperature` (°F), `shortwave_radiation` (W/m²), `snowfall` (in), `rain` (in), `snow_depth` (ft, converted to in).
- Not every model reaches 10 days: DWD ICON stops at about 7.5 days. Later days average the models that do reach them.
- **Averaging:** for each hour, take the mean of the models that returned a value (nulls are skipped).
  The detail view lists the models used.
- The `elevation` sent for each resort is its mid-mountain height, so temperatures are for that height, not the valley floor.

## Data source: measured snow depth (SNOTEL)

Resorts' own reported base numbers can't be loaded by a static page, so the app shows **measured snow depth** from the USDA's
[SNOTEL](https://www.nrcs.usda.gov/wps/portal/wcc/home/) network of automated mountain snow stations instead.
It also gives a link to the resort's official snow report.

- API: USDA NRCS AWDB REST (`wcc.sc.egov.usda.gov/awdbRestApi`). It's free, needs no key, and lets browsers call it directly.
- Each resort is matched by hand to its nearest active SNOTEL station that measures snow depth (`SNWD`).
  The station ID, name and elevation are stored in `RESORTS`, and matches are checked for distance and elevation.
- **One request** fetches the last 7 days of daily snow depth for every station. The app shows the most recent value.
- This request is separate from the forecast, so if SNOTEL is down the forecast still loads and the depth shows "unavailable".
- **Shown in the detail panel** as "Measured snow depth: 18" at <station> (elev ft, X mi away), <date>".
  It also appears as a marker on the snow depth chart, so it can be compared with the models.
- **Official snow report ↗** button next to the webcam button. Every link is checked like the webcam links.
- The page notes that a station measures one spot, so it won't exactly match the resort's official base.

## Features

### 1. Daily highs: sun and feels like (shown large on every resort card)
- **Feels like high** = the day's highest hourly "feels like" temperature (Open-Meteo `apparent_temperature`), averaged across the models.
  It accounts for wind chill and humidity, so on windy days it is colder than the air temperature. This replaced the earlier "shade high".
- **Sun high** = the day's highest hourly value of `air temp + 0.025 × solar radiation`.
  That adds about 12 °F at 500 W/m² of sun. **This is a rough estimate**, and the page says so.
- Cards show today's numbers. The detail panel shows all 10 days.

### 2. Snow forecast display (laid out like OpenSnow's Snow Summary)
Forecast length is **10 days** (today plus 9), and one extra past day is fetched for the "last 24 hours" numbers.

**Snow Summary strip** (detail panel):
- On the left, a **Last 24 Hours** box with one big number: modeled snowfall over the past 24 hours, labeled "Modeled". OpenSnow shows the resort's reported number here, which isn't available for free.
- Then **10 daily bars**, with the whole-inch amount above each bar and the weekday letter and date below. Weekends are bold.
- A day's amount is **6pm the night before to 6pm that day**, which is OpenSnow's rule: overnight snow plus daytime snow, i.e. what you'd ski that day.
- **Bar colors:** blue is under 6", orange is 6"+, purple is a rain/snow mix (at least 0.05" of rain in the same window, making up 20%+ of the total water, with snow counted at 10:1), and a thin gray line is 0".
- Above the bars, bracket headers for **Next 1-5 Days** and **Next 6-10 Days**, each with its total (the sum of the shown daily amounts).

**Powder Quality chart** (under the strip):
- Three thin bars per day, for 9am, noon and 3pm, fading toward the bottom.
- The rating is a simple stand-in for OpenSnow's own formula. It is based only on the fresh snow in the 24 hours before each time:
  - under 3" → **Okay** (gray, bottom band);
  - 3–6" → **Good** (blue, middle band);
  - 6"+ → **Excellent** (orange, top band).
- Bar height rises within each band as snow increases. Dashed lines separate the bands, and there's a legend on the left.

**Y-axis ticks:** both bar charts have a y-axis with tick marks and labels.
- Snow Summary: inches, in 3 even steps from 0 (e.g. 0/2/4/6 or 0/4/8/12), with faint gridlines behind the bars.
- Powder Quality: the fresh-snow cutoffs at the band edges, 0" / 3" / 6" / 12".
  The Okay band now starts at 0, so the ticks line up exactly. Zero-snow bars still show as a small stub.

**Snow depth:** a small Chart.js line chart of modeled snow depth at the end of each day. The page notes that this is the models' estimate, not the resort's reported base.

No OpenSnow name, logo or branding is used.

### 3. Powder day monitor
- A banner at the top lists every resort expecting **6 inches or more of new snow in the next 24 hours** (model average).
- Those resort cards are highlighted and get a "POWDER" badge.
- The 10-day table also highlights any single day with 6"+.
- If no resort qualifies, the banner says so.

### 4. Home page: 10-day strip and favorites
- Each resort card shows a **mini 10-day snow strip** right under the resort name.
  It uses the same bars, colors and amounts as the Snow Summary, plus a weekday letter under each bar.
- Each card has a **☆ button** to favorite it (★ when on). Favorites are saved in the visitor's own browser (`localStorage`), so they're per device and there are no accounts.
- The home page shows a **Favorites** section first. All other resorts sit in a collapsible **dropdown**, still grouped by state; its label shows how many resorts it holds and how many have powder.
- With no favorites saved, the dropdown starts open, and a hint explains the ☆ button.
- The powder banner always covers every resort, favorite or not.

### 5. Clicking a resort opens its details and webcams
- Clicking a card opens a detail panel with the Snow Summary strip, Powder Quality chart, 10-day table, snow depth chart, and a **"View webcams"** button.
- Most resorts block their cams from being embedded in other sites, so the button opens the resort's official webcam page in a new tab.
  Embedding them would be complex and unreliable, so the app doesn't try.
- Every webcam URL is checked before it goes in the list.

## Resorts (approximate coordinates, mid-mountain elevation)

- **Colorado:** Vail, Breckenridge, Keystone, Copper Mountain, Arapahoe Basin, Loveland, Winter Park, Steamboat, Snowmass, Telluride
- **Idaho:** Sun Valley, Bogus Basin, Brundage, Tamarack, Schweitzer
- **California:** Palisades Tahoe, Northstar, Kirkwood, Sugar Bowl
  (Mammoth is left out because no working webcam link could be confirmed. Add it to `RESORTS` in `app.js` once a link is found.)

Cards are grouped by state (in the dropdown of non-favorites).

## Out of scope (to keep it simple)
Accounts, favorites that sync across devices, maps, forecaster write-ups, push alerts, a backend, and embedded cam video.

## How to run
Open `index.html` in a browser. It needs an internet connection for the forecast data and Chart.js.

## Test checklist
- [x] Page loads, and all 19 resorts show sun and feels-like highs
- [x] Averaged values fall between the individual model values (spot-checked Steamboat; hourly and daily snow totals agree)
- [x] Powder banner and badges show up correctly (live data triggered them for Steamboat, so no threshold change was needed)
- [x] Clicking a card opens the detail panel and the chart draws
- [x] Every webcam link opens a working cam page (Steamboat's link was corrected to `/the-mountain/live-cams`)
- [x] Layout works at phone width (375px, no sideways scrolling)
- [x] Snow Summary shows 10 days with bracket totals, correct colors (orange 6"+, blue, purple mix, gray line for 0) and bold weekends
- [x] Powder Quality shows 3 bars per day in the right band; the table, depth chart and Snow Summary agree; no console errors
- [x] Both bar charts have y-axis ticks that line up with the bars (Steamboat's 11" bar ends just below the 12" tick)
- [x] Each home card shows the 10-day strip under the resort name
- [x] Starring a resort moves it to Favorites without opening the detail view; favorites survive a reload; the dropdown holds the rest, starts open with no favorites, and stays closed once closed
- [x] Phone width still fits with no sideways scrolling
- [x] Feels-like high falls within the four models' range (Vail: 28°, models 27–31°)
- [x] All 19 resorts show a measured SNOTEL depth with the station's name, elevation, distance and date, plus a marker on the depth chart
- [x] If SNOTEL is slow or down, the panel says "Loading" / "Unavailable right now" and the forecast still works
- [x] All 19 "Official snow report" links open the resort's own report page

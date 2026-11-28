// Snow Forecast: see plan.md

const POWDER_IN = 6;          // powder day = this many inches or more
const SUN_FACTOR = 0.025;     // °F added per W/m² of sunshine (rough estimate)

const MODELS = {
  gfs_seamless: "NOAA GFS",
  ecmwf_ifs025: "ECMWF",
  icon_seamless: "DWD ICON",
  gem_seamless: "Env. Canada GEM",
};

// elev = mid-mountain elevation in feet. cams / report = official webcam and snow report pages (all checked).
// snotel = nearest active SNOTEL station measuring snow depth: [station id, name, elevation ft, miles from resort].
const RESORTS = [
  // Colorado
  { name: "Vail", state: "Colorado", lat: 39.6061, lon: -106.3550, elev: 9850,
    cams: "https://www.vail.com/the-mountain/mountain-conditions/mountain-cams.aspx",
    report: "https://www.vail.com/the-mountain/mountain-conditions/snow-and-weather-report.aspx",
    snotel: ["842:CO:SNTL", "Vail Mountain", 10290, 1.6] },
  { name: "Breckenridge", state: "Colorado", lat: 39.4808, lon: -106.0667, elev: 11300,
    cams: "https://www.breckenridge.com/the-mountain/mountain-conditions/mountain-cams.aspx",
    report: "https://www.breckenridge.com/the-mountain/mountain-conditions/snow-and-weather-report.aspx",
    snotel: ["415:CO:SNTL", "Copper Mountain", 10500, 5.6] },
  { name: "Keystone", state: "Colorado", lat: 39.6045, lon: -105.9440, elev: 10850,
    cams: "https://www.keystoneresort.com/the-mountain/mountain-conditions/mountain-cams.aspx",
    report: "https://www.keystoneresort.com/the-mountain/mountain-conditions/snow-and-weather-report.aspx",
    snotel: ["505:CO:SNTL", "Grizzly Peak", 11110, 4.9] },
  { name: "Copper Mountain", state: "Colorado", lat: 39.5022, lon: -106.1511, elev: 11000,
    cams: "https://www.coppercolorado.com/the-mountain/webcams/",
    report: "https://www.coppercolorado.com/the-mountain/conditions-weather/snow-report/",
    snotel: ["415:CO:SNTL", "Copper Mountain", 10500, 1.4] },
  { name: "Arapahoe Basin", state: "Colorado", lat: 39.6425, lon: -105.8719, elev: 11900,
    cams: "https://www.arapahoebasin.com/mountain-cams/",
    report: "https://www.arapahoebasin.com/snow-report/",
    snotel: ["505:CO:SNTL", "Grizzly Peak", 11110, 0.3] },
  { name: "Loveland", state: "Colorado", lat: 39.6800, lon: -105.8979, elev: 11900,
    cams: "https://skiloveland.com/webcams/",
    report: "https://skiloveland.com/snow-report/",
    snotel: ["602:CO:SNTL", "Loveland Basin", 11410, 0.5] },
  { name: "Winter Park", state: "Colorado", lat: 39.8868, lon: -105.7625, elev: 10500,
    cams: "https://www.winterparkresort.com/the-mountain/mountain-cams",
    report: "https://www.winterparkresort.com/the-mountain/mountain-report",
    snotel: ["1186:CO:SNTL", "Fool Creek", 11130, 5.7] },
  { name: "Steamboat", state: "Colorado", lat: 40.4572, lon: -106.8045, elev: 8700,
    cams: "https://www.steamboat.com/the-mountain/live-cams",
    report: "https://www.steamboat.com/the-mountain/mountain-report",
    snotel: ["457:CO:SNTL", "Dry Lake", 8240, 5.4] },
  { name: "Snowmass", state: "Colorado", lat: 39.2084, lon: -106.9490, elev: 10300,
    cams: "https://www.aspensnowmass.com/four-mountains/mountain-cams",
    report: "https://www.aspensnowmass.com/four-mountains/snow-report",
    snotel: ["669:CO:SNTL", "North Lost Trail", 9190, 13.8] },
  { name: "Telluride", state: "Colorado", lat: 37.9375, lon: -107.8123, elev: 10900,
    cams: "https://www.tellurideskiresort.com/webcams/",
    report: "https://tellurideskiresort.com/snow-report/",
    snotel: ["1344:CO:SNTL", "Alta Lakes", 11290, 3.8] },
  // Idaho
  { name: "Sun Valley", state: "Idaho", lat: 43.6700, lon: -114.3900, elev: 7450,
    cams: "https://www.sunvalley.com/the-mountain/web-cams",
    report: "https://www.sunvalley.com/the-mountain/mountain-report",
    snotel: ["895:ID:SNTL", "Chocolate Gulch", 6310, 6.9] },
  { name: "Bogus Basin", state: "Idaho", lat: 43.7640, lon: -116.1010, elev: 6700,
    cams: "https://bogusbasin.org/your-mountain/conditions-webcams/",
    report: "https://bogusbasin.org/your-mountain/conditions-webcams/",
    snotel: ["978:ID:SNTL", "Bogus Basin", 6370, 0.2] },
  { name: "Brundage", state: "Idaho", lat: 45.0050, lon: -116.1550, elev: 6750,
    cams: "https://brundage.com/live-cams/",
    report: "https://brundage.com/on-the-mountain/snow-report/",
    snotel: ["370:ID:SNTL", "Brundage Reservoir", 6280, 2.9] },
  { name: "Tamarack", state: "Idaho", lat: 44.6710, lon: -116.1230, elev: 6300,
    cams: "https://tamarackidaho.com/about/webcams",
    report: "https://tamarackidaho.com/the-mountain/snow-report",
    snotel: ["782:ID:SNTL", "Puhi Flat", 6240, 9.2] },
  { name: "Schweitzer", state: "Idaho", lat: 48.3678, lon: -116.6228, elev: 5200,
    cams: "https://www.schweitzer.com/mountain-info/webcam",
    report: "https://www.schweitzer.com/mountain-info/mountain-report",
    snotel: ["738:ID:SNTL", "Schweitzer Basin", 6090, 0.9] },
  // California
  { name: "Palisades Tahoe", state: "California", lat: 39.1970, lon: -120.2357, elev: 7600,
    cams: "https://www.palisadestahoe.com/mountain-information/webcams",
    report: "https://www.palisadestahoe.com/mountain-information/mountain-report",
    snotel: ["784:CA:SNTL", "Palisades Tahoe", 8010, 1.7] },
  { name: "Northstar", state: "California", lat: 39.2746, lon: -120.1210, elev: 7500,
    cams: "https://www.northstarcalifornia.com/the-mountain/mountain-conditions/mountain-cams.aspx",
    report: "https://www.northstarcalifornia.com/the-mountain/mountain-conditions/snow-and-weather-report.aspx",
    snotel: ["834:CA:SNTL", "Truckee #2", 6500, 3.8] },
  { name: "Kirkwood", state: "California", lat: 38.6847, lon: -120.0654, elev: 8800,
    cams: "https://www.kirkwood.com/the-mountain/mountain-conditions/mountain-cams.aspx",
    report: "https://www.kirkwood.com/the-mountain/mountain-conditions/snow-and-weather-report.aspx",
    snotel: ["1067:CA:SNTL", "Carson Pass", 8360, 3.5] },
  { name: "Sugar Bowl", state: "California", lat: 39.3045, lon: -120.3337, elev: 7600,
    cams: "https://www.sugarbowl.com/webcams",
    report: "https://www.sugarbowl.com/conditions",
    snotel: ["428:CA:SNTL", "Central Sierra Snow Lab", 6890, 2.3] },
];

const DAYS = 10;              // forecast length shown
let chart = null;

// ---------- Fetch ----------

async function fetchForecasts() {
  const params = new URLSearchParams({
    latitude: RESORTS.map(r => r.lat).join(","),
    longitude: RESORTS.map(r => r.lon).join(","),
    elevation: RESORTS.map(r => Math.round(r.elev * 0.3048)).join(","), // feet -> meters
    hourly: "temperature_2m,apparent_temperature,shortwave_radiation,snowfall,rain,snow_depth",
    models: Object.keys(MODELS).join(","),
    temperature_unit: "fahrenheit",
    precipitation_unit: "inch",
    timezone: "auto",
    past_days: "1",
    forecast_days: String(DAYS),
  });
  const res = await fetch("https://api.open-meteo.com/v1/forecast?" + params);
  if (!res.ok) throw new Error("Forecast request failed (" + res.status + ")");
  const data = await res.json();
  return Array.isArray(data) ? data : [data];
}

// ---------- Averaging across models ----------

// Mean of the models that have a value at index i (nulls skipped).
function avgAt(block, variable, i) {
  const vals = [];
  for (const m of Object.keys(MODELS)) {
    const arr = block[variable + "_" + m];
    if (arr && arr[i] != null && !isNaN(arr[i])) vals.push(arr[i]);
  }
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

// Models that returned at least one value for a variable.
function modelsWith(block, variable) {
  return Object.keys(MODELS).filter(m => {
    const arr = block[variable + "_" + m];
    return arr && arr.some(v => v != null);
  });
}

// Powder quality from fresh snow (inches) in the prior 24 hours.
// Returns a band and a height from 0 to 1 (bottom third = Okay, middle = Good, top = Excellent).
function powderQuality(snow24) {
  if (snow24 >= 6) return { band: "deep", height: 2 / 3 + Math.min((snow24 - 6) / 6, 1) / 3 };
  if (snow24 >= 3) return { band: "light", height: 1 / 3 + ((snow24 - 3) / 3) / 3 };
  return { band: "okay", height: (snow24 / 3) / 3 };
}

// Turn one Open-Meteo location result into what the page needs.
function summarize(resort, data) {
  const h = data.hourly;

  // Hourly averages. Open-Meteo snowfall/rain at time T = amount in the hour ending at T.
  const hours = h.time.map((t, i) => {
    const temp = avgAt(h, "temperature_2m", i);
    const sw = avgAt(h, "shortwave_radiation", i);
    const depthFt = avgAt(h, "snow_depth", i);
    return {
      time: t,
      feels: avgAt(h, "apparent_temperature", i),
      sun: temp != null ? temp + SUN_FACTOR * (sw || 0) : null,
      snow: avgAt(h, "snowfall", i) || 0,
      rain: avgAt(h, "rain", i) || 0,
      depthIn: depthFt != null ? depthFt * 12 : null,
    };
  });

  const sum = (from, to, key) => hours.slice(Math.max(from, 0), Math.max(to, 0)).reduce((s, x) => s + x[key], 0);
  const indexOf = (date, hour) => hours.findIndex(x => x.time === `${date}T${String(hour).padStart(2, "0")}:00`);

  // Dates in the data: [yesterday, today, ... today+9]. Drop yesterday.
  const dates = [...new Set(hours.map(x => x.time.slice(0, 10)))].slice(1, 1 + DAYS);

  const days = dates.map(date => {
    const dayHours = hours.filter(x => x.time.startsWith(date));
    const feels = dayHours.map(x => x.feels).filter(v => v != null);
    const suns = dayHours.map(x => x.sun).filter(v => v != null);
    const depths = dayHours.map(x => x.depthIn).filter(v => v != null);
    // Day's snow = 6pm the night before through 6pm that day (night + day).
    const i18 = indexOf(date, 18);
    // Powder quality at 9am, noon and 3pm = fresh snow in the 24 hours before.
    const quality = [9, 12, 15].map(hr => {
      const i = indexOf(date, hr);
      return powderQuality(sum(i - 23, i + 1, "snow"));
    });
    return {
      date,
      feelsHigh: feels.length ? Math.max(...feels) : null,
      sunHigh: suns.length ? Math.max(...suns) : null,
      snow: sum(i18 - 23, i18 + 1, "snow"),
      rain: sum(i18 - 23, i18 + 1, "rain"),
      depthEnd: depths.length ? depths[depths.length - 1] : null,
      quality,
    };
  });

  // Current local hour at the resort
  const localNow = new Date(Date.now() + data.utc_offset_seconds * 1000).toISOString().slice(0, 13);
  let now = hours.findIndex(x => x.time.slice(0, 13) === localNow);
  if (now < 0) now = 24;
  const depthNow = hours[now] ? hours[now].depthIn : null;
  const last24 = sum(now - 24, now, "snow");
  const next24 = sum(now, now + 24, "snow");

  const used = modelsWith(h, "temperature_2m").map(m => MODELS[m]);

  return { ...resort, days, depthNow, last24, next24, models: used, isPowder: next24 >= POWDER_IN };
}

// ---------- Measured snow depth (SNOTEL) ----------

// undefined = still loading, null = failed, otherwise { stationId: { date, value } }
let snotelData;

async function fetchSnotel() {
  const ids = [...new Set(RESORTS.map(r => r.snotel[0]))].join(",");
  const day = ms => new Date(ms).toISOString().slice(0, 10);
  const params = new URLSearchParams({
    stationTriplets: ids,
    elements: "SNWD",
    duration: "DAILY",
    beginDate: day(Date.now() - 7 * 86400000),
    endDate: day(Date.now() + 86400000),
  });
  const res = await fetch("https://wcc.sc.egov.usda.gov/awdbRestApi/services/v1/data?" + params);
  if (!res.ok) throw new Error("SNOTEL request failed (" + res.status + ")");
  const out = {};
  for (const station of await res.json()) {
    const values = ((station.data && station.data[0] && station.data[0].values) || []).filter(v => v.value != null);
    if (values.length) out[station.stationTriplet] = values[values.length - 1];
  }
  return out;
}

function measuredHTML(r) {
  const [id, stationName, stationElev, miles] = r.snotel;
  const where = `${stationName} SNOTEL · ${stationElev.toLocaleString()} ft · ${miles} mi away`;
  const models = r.depthNow != null ? `<div class="m-models">Models now: ${Math.round(r.depthNow)}"</div>` : "";
  if (snotelData === undefined) return `<div class="m-num">…</div><div><b>Measured snow depth</b><br><span class="m-where">Loading ${where}</span></div>`;
  const reading = snotelData && snotelData[id];
  if (!reading) return `<div class="m-num">–</div><div><b>Measured snow depth</b><br><span class="m-where">Unavailable right now (${where})</span>${models}</div>`;
  const date = dateObj(reading.date).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return `<div class="m-num">${Math.round(reading.value)}"</div><div><b>Measured snow depth</b><br><span class="m-where">${where} · ${date}</span>${models}</div>`;
}

// ---------- Rendering ----------

const fmtT = v => (v == null ? "–" : Math.round(v) + "°");
const fmtIn = v => (v == null ? "–" : v.toFixed(1) + '"');
const dateObj = date => new Date(date + "T12:00");
const dayName = date => dateObj(date).toLocaleDateString(undefined, { weekday: "short", month: "numeric", day: "numeric" });
const inches = d => Math.round(d.snow); // whole inches, as shown on the bars
// Rain/snow mix: at least 0.05" of rain AND rain is 20%+ of the water (snow counted at 10:1).
const isMixed = d => d.rain >= 0.05 && d.rain >= 0.2 * (d.rain + d.snow / 10);

function renderPowder(list) {
  const el = document.getElementById("powder");
  const hits = list.filter(r => r.isPowder).sort((a, b) => b.next24 - a.next24);
  if (hits.length) {
    el.className = "powder on";
    el.textContent = "❄ POWDER ALERT: " + hits.map(r => r.name + " " + fmtIn(r.next24)).join(" · ") + " in the next 24 hours";
  } else {
    el.className = "powder";
    el.textContent = `No resorts expecting ${POWDER_IN}"+ in the next 24 hours.`;
  }
}

// ---------- Favorites (saved in this browser only) ----------

const FAV_KEY = "snowForecastFavorites";
function loadFavorites() {
  try { return new Set(JSON.parse(localStorage.getItem(FAV_KEY)) || []); } catch { return new Set(); }
}
function saveFavorites() {
  try { localStorage.setItem(FAV_KEY, JSON.stringify([...favorites])); } catch { /* storage blocked: favorites last until reload */ }
}
let favorites = loadFavorites();
let resortList = [];

function toggleFavorite(name) {
  if (favorites.has(name)) favorites.delete(name); else favorites.add(name);
  saveFavorites();
  renderCards(resortList);
}

// ---------- Home page cards ----------

function makeCard(r) {
  const today = r.days[0];
  const total = r.days.reduce((s, x) => s + x.snow, 0);
  const fav = favorites.has(r.name);
  const card = document.createElement("div");
  card.className = "card" + (r.isPowder ? " powder-card" : "");
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.innerHTML = `
    <div class="card-top">
      <span class="card-name">${r.name}</span>
      <span class="card-tags">
        ${r.isPowder ? '<span class="badge">POWDER</span>' : ""}
        <button class="star${fav ? " on" : ""}" aria-pressed="${fav}" aria-label="${fav ? "Remove from" : "Add to"} favorites">${fav ? "★" : "☆"}</button>
      </span>
    </div>
    <div class="mini">
      <div class="ss-cols">${snowBarsHTML(r, snowScale(r.days.map(inches)).top, 28)}</div>
      <div class="ss-cols">${dayLabelsHTML(r, true)}</div>
    </div>
    <div class="highs">
      <div class="high sun"><div class="num">${fmtT(today.sunHigh)}</div><div class="lbl">Sun high</div></div>
      <div class="high feels"><div class="num">${fmtT(today.feelsHigh)}</div><div class="lbl">Feels like</div></div>
    </div>
    <div class="snow">Next 24h: <b>${fmtIn(r.next24)}</b> · ${DAYS} days: <b>${fmtIn(total)}</b></div>`;
  card.addEventListener("click", () => openDetail(r));
  card.addEventListener("keydown", e => { if (e.target === card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openDetail(r); } });
  card.querySelector(".star").addEventListener("click", e => { e.stopPropagation(); toggleFavorite(r.name); });
  return card;
}

function gridOf(resorts) {
  const grid = document.createElement("div");
  grid.className = "grid";
  resorts.forEach(r => grid.appendChild(makeCard(r)));
  return grid;
}

function renderCards(list) {
  const main = document.getElementById("resorts");
  const oldDropdown = document.getElementById("others");
  const wasOpen = oldDropdown ? oldDropdown.open : null;
  main.innerHTML = "";

  const favs = list.filter(r => favorites.has(r.name));
  const others = list.filter(r => !favorites.has(r.name));

  // Favorites section
  const favSection = document.createElement("section");
  favSection.className = "state";
  favSection.innerHTML = "<h2>Favorites</h2>";
  if (favs.length) favSection.appendChild(gridOf(favs));
  else favSection.insertAdjacentHTML("beforeend", '<p class="hint">Tap ☆ on a resort to add it to your favorites. Everything else stays in the list below.</p>');
  main.appendChild(favSection);

  // Everything else, collapsed into a dropdown, grouped by state
  if (others.length) {
    const powderCount = others.filter(r => r.isPowder).length;
    const dropdown = document.createElement("details");
    dropdown.id = "others";
    dropdown.open = wasOpen ?? favs.length === 0;
    dropdown.innerHTML = `<summary>${favs.length ? "Other resorts" : "All resorts"} (${others.length})${powderCount ? ` · <span class="deep">${powderCount} powder</span>` : ""}</summary>`;
    for (const state of ["Colorado", "Idaho", "California"]) {
      const inState = others.filter(r => r.state === state);
      if (!inState.length) continue;
      const section = document.createElement("section");
      section.className = "state";
      section.innerHTML = `<h2>${state}</h2>`;
      section.appendChild(gridOf(inState));
      dropdown.appendChild(section);
    }
    main.appendChild(dropdown);
  }
}

// Weekday letter + date number under each day column
function dayLabelsHTML(r, letterOnly = false) {
  return r.days.map(d => {
    const dt = dateObj(d.date);
    const weekend = dt.getDay() === 0 || dt.getDay() === 6;
    const letter = dt.toLocaleDateString(undefined, { weekday: "narrow" });
    return `<div class="day-lbl${weekend ? " weekend" : ""}"><span>${letter}</span>${letterOnly ? "" : `<span>${dt.getDate()}</span>`}</div>`;
  }).join("");
}

// Top of the snow bar scale: 3 even steps that cover the biggest day (min 6").
// e.g. max 5 -> 0/2/4/6, max 11 -> 0/4/8/12, max 25 -> 0/10/20/30
function snowScale(amounts) {
  const step = Math.max(2, Math.ceil(Math.max(...amounts) / 6) * 2);
  return { step, top: step * 3 };
}

// 10 snow bars with whole-inch values above them. barPx = height of the top of the scale.
function snowBarsHTML(r, top, barPx) {
  return r.days.map(d => {
    const amt = inches(d);
    const cls = amt < 1 ? "none" : isMixed(d) ? "mixed" : amt >= POWDER_IN ? "deep" : "light";
    const height = amt < 1 ? 2 : Math.max(3, Math.min(amt / top, 1) * barPx);
    return `<div class="ss-col"><span class="ss-val ${cls}">${amt < 1 ? "" : amt}</span><div class="ss-bar ${cls}" style="height:${height}px"></div></div>`;
  }).join("");
}

// Y-axis tick: label + short tick line, centered on `bottom` (any CSS length).
const tickHTML = (label, bottom) => `<div class="tick" style="bottom:${bottom}"><span>${label}</span></div>`;

const SS_BAR_PX = 64; // height of the top tick in the Snow Summary

function snowSummaryHTML(r) {
  const amounts = r.days.map(inches);
  const { step, top } = snowScale(amounts);
  const levels = [0, step, step * 2, top];
  const ticks = levels.map(v => tickHTML(v + '"', (v / top) * SS_BAR_PX + "px")).join("");
  const grid = levels.slice(1).map(v => `<div class="gridline" style="bottom:${(v / top) * SS_BAR_PX}px"></div>`).join("");
  const total1 = amounts.slice(0, 5).reduce((a, b) => a + b, 0);
  const total2 = amounts.slice(5, 10).reduce((a, b) => a + b, 0);
  return `
    <div class="ss-last">
      <div class="ss-last-lbl">Last 24 Hours</div>
      <div class="ss-big">${Math.round(r.last24)}"</div>
      <div class="ss-last-sub">Modeled</div>
    </div>
    <div class="ss-main">
      <div></div>
      <div class="ss-groups">
        <div class="ss-group" style="grid-column:1 / 6"><span>Next 1-5 Days</span><b class="${total1 >= POWDER_IN ? "deep" : "light"}">${total1}"</b></div>
        <div class="ss-group" style="grid-column:6 / 11"><span>Next 6-10 Days</span><b class="${total2 >= POWDER_IN ? "deep" : "light"}">${total2}"</b></div>
      </div>
      <div class="y-axis ss-axis">${ticks}</div>
      <div class="ss-plot">${grid}<div class="ss-cols">${snowBarsHTML(r, top, SS_BAR_PX)}</div></div>
      <div></div>
      <div class="ss-cols">${dayLabelsHTML(r)}</div>
    </div>`;
}

function powderQualityHTML(r) {
  const cols = r.days.map(d =>
    `<div class="pq-col">${d.quality.map(q =>
      `<div class="pq-bar ${q.band}" style="height:${(q.height * 100).toFixed(1)}%"></div>`).join("")}</div>`
  ).join("");
  // Band edges: 0" bottom, 3" Okay/Good, 6" Good/Excellent, 12" top
  const ticks = [[0, 0], [3, 1 / 3], [6, 2 / 3], [12, 1]]
    .map(([inch, pos]) => tickHTML(inch + '"', (pos * 100).toFixed(2) + "%")).join("");
  return `
    <div class="pq-legend">
      <div><i class="dot deep"></i>Excellent</div>
      <div><i class="dot light"></i>Good</div>
      <div><i class="dot okay"></i>Okay</div>
    </div>
    <div class="y-axis pq-axis">${ticks}</div>
    <div class="pq-area"><div class="ss-cols pq-cols">${cols}</div></div>
    <div></div><div></div>
    <div class="ss-cols">${dayLabelsHTML(r)}</div>`;
}

function openDetail(r) {
  document.getElementById("d-name").textContent = r.name + ", " + r.state;
  document.getElementById("d-elev").textContent = "Forecast point " + r.elev.toLocaleString() + " ft";
  document.getElementById("d-cams").href = r.cams;
  document.getElementById("d-report").href = r.report;
  document.getElementById("d-measured").innerHTML = measuredHTML(r);
  document.getElementById("d-models").textContent = r.models.join(", ");
  openResort = r;
  document.getElementById("d-summary").innerHTML = snowSummaryHTML(r);
  document.getElementById("d-quality").innerHTML = powderQualityHTML(r);

  const rows = r.days.map(d => `
    <tr class="${inches(d) >= POWDER_IN ? "powder-day" : ""}">
      <td>${dayName(d.date)}</td>
      <td class="sun">${fmtT(d.sunHigh)}</td>
      <td class="feels">${fmtT(d.feelsHigh)}</td>
      <td>${inches(d)}"</td>
      <td>${fmtIn(d.depthEnd)}</td>
    </tr>`).join("");
  document.getElementById("d-table").innerHTML =
    `<tr><th>Day</th><th>Sun high</th><th>Feels like high</th><th>New snow</th><th>Snow depth</th></tr>${rows}`;

  document.getElementById("detail").showModal();
  drawChart(r);
}

function drawChart(r) {
  if (chart) chart.destroy();
  if (typeof Chart === "undefined") return; // chart library failed to load
  const datasets = [
    { label: "Models (in)", data: r.days.map(d => d.depthEnd), borderColor: "#5aa9ff", backgroundColor: "rgba(90,169,255,0.15)", fill: true, tension: 0.3 },
  ];
  // Latest SNOTEL reading, drawn as one marker on the first day for comparison
  const reading = snotelData && snotelData[r.snotel[0]];
  if (reading) {
    const date = dateObj(reading.date).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    datasets.push({
      label: `Measured, ${r.snotel[1]} SNOTEL (${date})`,
      data: r.days.map((d, i) => (i === 0 ? reading.value : null)),
      showLine: false, pointStyle: "rectRot", pointRadius: 8, pointHoverRadius: 9,
      borderColor: "#f26b1d", backgroundColor: "#f26b1d",
    });
  }
  chart = new Chart(document.getElementById("d-chart"), {
    type: "line",
    data: { labels: r.days.map(d => dayName(d.date)), datasets },
    options: {
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: "#cfcfcf", usePointStyle: true } } },
      scales: {
        x: { ticks: { color: "#9a9a9a" }, grid: { color: "#2c2c2c" } },
        y: { beginAtZero: true, title: { display: true, text: "Inches", color: "#9a9a9a" }, ticks: { color: "#9a9a9a" }, grid: { color: "#2c2c2c" } },
      },
    },
  });
}

// ---------- Start ----------

document.getElementById("d-close").addEventListener("click", () => document.getElementById("detail").close());

let openResort = null; // resort shown in the detail panel

// SNOTEL loads on its own so a slow or failed request never holds up the forecast.
function loadSnotel() {
  fetchSnotel()
    .then(data => { snotelData = data; })
    .catch(() => { snotelData = null; })
    .then(() => {
      // Refresh the detail panel if it's open while the readings arrive
      if (openResort && document.getElementById("detail").open) {
        document.getElementById("d-measured").innerHTML = measuredHTML(openResort);
        drawChart(openResort);
      }
    });
}

async function load() {
  try {
    const results = await fetchForecasts();
    resortList = RESORTS.map((r, i) => summarize(r, results[i]));
    renderPowder(resortList);
    renderCards(resortList);
    document.getElementById("updated").textContent = "Updated " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  } catch (err) {
    document.getElementById("powder").className = "powder";
    document.getElementById("powder").textContent = "";
    document.getElementById("resorts").innerHTML =
      `<p class="error">Couldn't load the forecast: ${err.message}. <button onclick="load()">Try again</button></p>`;
    document.getElementById("updated").textContent = "Not loaded";
  }
}

loadSnotel();
load();

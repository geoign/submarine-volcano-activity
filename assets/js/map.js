// A single filtered, ordered set of areas drives both the map and the list.

import {
  CLASSES, LANG, bi, icon, quicklookURL, t, el, clear, renderChrome, loadJSON, onLang, onTheme, cssVar, countryName, classLabel, showError,
} from "./common.js?v=20";
import { $, query, fromQuery, encoded, remember, wireFilters, choices, classChoices, filterCount } from "./filters.js?v=20";
import {
  aliases, normalized, loadAreas, areaName, areaAlt, lastDay, screenedText, liveMissing, loadNotice,
} from "./data.js?v=21";
import { reliefLayer, LINE, LINE_CASING } from "./basemap.js?v=1";

renderChrome("map");

const L = window.L;
// The world view runs from 35°W eastwards to 325°E so that the Pacific is whole and the cut lies in the
// Atlantic. The map can be moved half a turn beyond either end, so that an area next to the cut can
// be brought to the centre; everything drawn is repeated there (copyLon).
const WEST = -35;
const MARGIN = 180;
const RADIUS = [7.5, 7, 6.5, 5.5, 5.5, 4.5, 4, 4.5];
const STATUSES = ["monitored", "screened", "not_monitored", "archive"];

// Orders of the list. "recent" (the default) puts first the areas whose latest episode of the shown
// classes ended last, so that what the monitor found in its latest runs comes to the top. In that
// order a row shows the area's latest state, not the most significant class of the whole period:
// the most significant class of the episodes that reach into the RECENT_DAYS days before the
// latest episode ended (the author, 2026-12-14).
const RECENT_DAYS = 7;
const rankOf = (r) => (r.s.top < 0 ? 99 : r.s.top);
const recentOf = (r) => (r.s.recent < 0 ? 99 : r.s.recent);
const byLast = (x, y) => (y.s.last > x.s.last ? 1 : y.s.last < x.s.last ? -1 : 0);
const byName = (x, y) => areaName(x.a).localeCompare(areaName(y.a), LANG);
const SORTS = {
  class: (x, y) => rankOf(x) - rankOf(y) || byLast(x, y) || byName(x, y),
  recent: (x, y) => byLast(x, y) || recentOf(x) - recentOf(y) || byName(x, y),
  name: (x, y) => byName(x, y) || x.a.id.localeCompare(y.a.id),
};

function daysBefore(day, n) {
  const d = new Date(day.slice(0, 10) + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

const major = CLASSES.slice(0, 4);
const presets = { main:major, records:CLASSES, areas:CLASSES };
const scope = Object.hasOwn(presets, query.get("scope")) ? query.get("scope") : "main";
const state = {
  period:["1y","5y"].includes(query.get("period")) ? query.get("period") : "all",
  search:query.get("q") || "", scope,
  shown:fromQuery("classes", CLASSES, presets[scope]), status:fromQuery("status", STATUSES, STATUSES),
  sort:Object.hasOwn(SORTS, query.get("sort")) ? query.get("sort") : "recent",
};
let data, map, polyLayer, aoi, last, names, rows = [];
const markers = new Map();
const labels = [];
const rank = s => state.sort === "recent" ? s.recent : s.top;
function link(a, s) {
  const url = new URLSearchParams({id:a.id});
  if (s?.n) {
    // The summaries contain no episode IDs. Match the same dates and class on the detail page.
    const {start,end} = s.latest[rank(s)];
    url.set("start",start);
    url.set("end",end);
    url.set("class",CLASSES[rank(s)]);
  }
  return "area.html?" + url;
}

const shiftLon = (lon) => (lon < WEST ? lon + 360 : lon);
/** The longitude at which the same place appears again within the margin of the map. */
const copyLon = (lon) => (lon < WEST + 180 ? lon + 360 : lon - 360);
const statusOf = (a) => (a.status === "excluded" ? "not_monitored" : a.status);

function periodStart() {
  if (state.period === "all") return "0000";
  const d = new Date(last + "T00:00:00Z");
  d.setUTCFullYear(d.getUTCFullYear() - (state.period === "5y" ? 5 : 1));
  return d.toISOString().slice(0, 10);
}

/** Episodes of an area that fall in the period and belong to a shown class: their counts by class,
 *  the most significant class (top), the end of the latest (last) and the most significant class
 *  of those that reach into the RECENT_DAYS days before it (recent). */
function summarise(a) {
  const from = periodStart();
  const counts = new Array(CLASSES.length).fill(0);
  const kept = [], latest = [];
  let top = -1, end = "";
  for (const [start, e, rank] of a.episodes) {
    if (e < from || !state.shown.has(CLASSES[rank])) continue;
    counts[rank]++;
    kept.push([e, rank]);
    if (!latest[rank] || e > latest[rank].end) latest[rank] = {start,end:e};
    if (top < 0 || rank < top) top = rank;
    if (e > end) end = e;
  }
  let recent = -1;
  if (end) {
    const since = daysBefore(end, RECENT_DAYS);
    for (const [e, rank] of kept) if (e >= since && (recent < 0 || rank < recent)) recent = rank;
  }
  return { counts, top, recent, latest, last: end, n: counts.reduce((x, y) => x + y, 0) };
}

function matches(a) {
  const q = normalized(state.search);
  if (!q) return true;
  return [a.name, a.name_ja, a.country, countryName(a.country || ""), a.id, a.gvp, ...(a.legacy || []), ...(names.get(a.id) || [])]
    .some(s => normalized(String(s || "")).includes(q));
}

function statusText(a) {
  if (a.status === "monitored") return t("a.status.monitored", { tier: a.tier });
  if (a.status === "screened") return screenedText(a);
  if (a.status === "excluded") return t("a.status.excluded");
  if (a.status === "archive") return t("a.status.archive");
  return t("a.status.not_monitored", { tier: a.tier });
}

function popupContent(a, s) {
  const alt = areaAlt(a);
  const box = el("div", { class: "popup" },
    el("h3", { text: areaName(a) }),
    el("div", { class: "meta", text: [alt, statusText(a), a.country ? countryName(a.country) : ""].filter(Boolean).join(" · ") }));
  if (s.n) {
    box.append(el("ul", {}, ...CLASSES.map((c, i) => s.counts[i]
      ? el("li", {}, el("i", { class: `dot ${c}` }), `${classLabel(c)}: ${s.counts[i]}`) : null)));
  } else {
    box.append(el("p", { class: "meta", text: t("map.noepisode") }));
  }
  box.append(el("a", { href: link(a,s), text: t("map.open") }));
  return box;
}

function drawBase() {
  reliefLayer().addTo(map);
  const grid = [];
  const [west, east] = [WEST - MARGIN, WEST + 360 + MARGIN];
  for (let x = Math.ceil(west / 30) * 30; x <= east; x += 30) grid.push([[-81,x],[81,x]]);
  for (let y = -60; y <= 60; y += 30) grid.push([[y,west],[y,east]]);
  L.polyline(grid,{color:"#d3edf8",weight:0.7,opacity:0.15,interactive:false}).addTo(map);
  map.createPane("names").style.zIndex = 350;
}

function placeNames() {
  for (const m of labels.splice(0)) m.remove();
  if (map.getZoom() > 3.9 || map.getSize().x < 500) return;
  for (const [y,x,en,ja] of [
    [49,81,"ASIA","アジア"],[48,257,"NORTH AMERICA","北アメリカ"],[-14,302,"S. AMERICA","南アメリカ"],
    [-25,134,"AUSTRALIA","オーストラリア"],[7,18,"AFRICA","アフリカ"],
    [9,205,"PACIFIC OCEAN","太平洋"],[-17,75,"INDIAN OCEAN","インド洋"],
  ]) {
    for (const lon of [x, copyLon(x)]) labels.push(L.marker([y,lon],{pane:"names",interactive:false,keyboard:false,
      icon:L.divIcon({className:"geo",html:bi(en,ja),iconSize:[122,20]})}).addTo(map));
  }
}

function drawPolygons() {
  if (polyLayer) polyLayer.remove();
  if (!aoi || map.getZoom() < 5) return;
  const visible = new Set(rows.map(r => r.a.id));
  polyLayer = L.layerGroup().addTo(map);
  for (const f of aoi.features) {
    const a = data.byId.get(f.properties.id);
    if (!a || !visible.has(a.id)) continue;
    const mon = a.status === "monitored";
    for (const at of [shiftLon, x => copyLon(shiftLon(x))]) {
      const rings = f.geometry.coordinates.map(ring => ring.map(([x,y]) => [y, at(x)]));
      const casing = L.polygon(rings, { ...LINE_CASING, weight:mon ? 4 : 3 }).addTo(polyLayer);
      const p = L.polygon(rings, { color:LINE, weight:mon ? 1.8 : 1.2,
        fillOpacity:0.05,dashArray:mon ? null : "3 3" }).addTo(polyLayer);
      p.bindTooltip(() => el("span", { text:areaName(a) + " · " + statusText(a) }), {sticky:true});
      p.on("click", () => { location.href = link(a,rows.find(r => r.a.id === a.id)?.s); });
      p.bringToBack();
      casing.bringToBack();
    }
  }
}

function drawMarkers() {
  for (const pair of markers.values()) for (const m of pair) m.remove();
  markers.clear();
  const colours = CLASSES.map(c => cssVar("--c-" + c));
  // The first item in the list stays clickable when two markers overlap.
  for (const {a,s} of [...rows].reverse()) {
    const idx = rank(s), key = CLASSES[idx];
    const lon = shiftLon(a.lon);
    markers.set(a.id, [lon, copyLon(lon)].map(x => L.circleMarker([a.lat, x], {
      radius:RADIUS[idx] || 3.4, fillColor:colours[idx] || "#254859", fillOpacity:1,
      color:"#fcfcfb", weight:idx < 0 ? 1 : 1.6,
    }).addTo(map)
      .bindTooltip(() => el("span", {text:areaName(a) + " · " + (key ? classLabel(key) : t("class.none"))}),
        {direction:"top",offset:[0,-5]})
      .bindPopup(() => popupContent(a,s), {maxWidth:280})));
  }
}

function drawList() {
  const list = clear($("list"));
  $("list-count").textContent = bi(rows.length + (rows.length === 1 ? " area" : " areas"), rows.length + " 区域");
  if (!rows.length) list.append(el("p",{class:"notice"}, t("map.list.empty"), " ",
    el("button",{class:"text-btn",onclick:reset,text:bi("Clear filters","条件を解除")})));
  for (const {a,s} of rows) {
    const key = CLASSES[rank(s)];
    const pair = markers.get(a.id);
    const highlight = () => {
      for (const m of pair) { m.setRadius(10); if (map.getBounds().contains(m.getLatLng())) m.openTooltip(); }
    };
    const leave = () => { for (const m of pair) { m.setRadius(RADIUS[rank(s)] || 3.4); m.closeTooltip(); } };
    const nameAlias = names.get(a.id);
    const q = normalized(state.search);
    const alias = q && !normalized(areaName(a)).includes(q) && [...(nameAlias || [])].find(n => normalized(n).includes(q));
    list.append(el("a",{class:"row",href:link(a,s),onmouseenter:highlight,onmouseleave:leave,onfocus:highlight,onblur:leave},
      el("i",{class:"dot " + (key || "none")}),
      el("div",{},el("span",{class:"name",text:areaName(a)}),
        alias ? el("span",{class:"meta", text:" · " + alias}) : null,
        el("div",{class:"meta",text:[countryName(a.country || ""), key ? classLabel(key) : bi("No matching episode","該当する事例なし")].filter(Boolean).join(" · ")})),
      el("time",{class:"when",text:s.last}),icon("next")));
  }
  list.scrollTop = 0;
}

function controls() {
  const custom = encoded(state.shown, presets[state.scope]);
  const status = encoded(state.status, STATUSES);
  remember({sort:state.sort === "recent" ? null : state.sort, q:state.search,
    period:state.period === "all" ? null : state.period, scope:state.scope === "main" ? null : state.scope, classes:custom, status});
  filterCount(Number(!!custom) + Number(!!status), custom || status || state.search || state.sort !== "recent"
    || state.period !== "all" || state.scope !== "main");
  $("latest").textContent = last;
  $("sort").value = state.sort;
  for (const b of $("period").children) b.setAttribute("aria-pressed",String(b.dataset.period === state.period));
  const select = clear($("scope"));
  for (const [v,en,ja] of [["main","Key episodes","主な観測事例"],["records","All episodes","全判定の事例"],
    ["areas","All areas","全区域（事例なしも含む）"]]) select.append(el("option",{value:v,text:bi(en,ja)}));
  if (custom) select.append(el("option",{value:"custom",disabled:true,text:bi("Custom classes","区分を指定中")}));
  select.value = custom ? "custom" : state.scope;
  classChoices(state.shown, () => { state.scope = "records"; redraw(); });
  choices("statuses", STATUSES, state.status, redraw, s => t("map.status." + s, {n:data.areas.filter(a => statusOf(a) === s).length}));
  const legend = clear($("key"));
  for (const c of CLASSES) if (state.shown.has(c)) legend.append(el("span",{},el("i",{class:"dot " + c}),classLabel(c)));
  if (rows.some(r => !r.s.n)) legend.append(el("span",{},el("i",{class:"dot none"}),bi("No matching episode","該当する事例なし")));
  $("meaning").textContent = bi("The date is the last day of the latest matching episode. ","日付は条件に合う最新の事例の最終日です。") +
    (state.sort === "recent" ? bi("The colour shows the highest-ranked class from seven days before that date through the date itself. Open the area for the corresponding episode and its representative image, if available.",
      "点の色はその日から7日前までに終了した事例のうち、凡例の先頭に最も近い区分を示します。区域を開くと、その区分の事例を選択し、代表画像があれば表示します。") :
      bi("The colour shows the highest-ranked class in the selected period.","点の色は期間内の事例のうち、凡例の先頭に最も近い区分を示します。"));
}

function redraw() {
  const searchAreas = state.search.trim() && state.scope === "main" && !encoded(state.shown, major) && state.period === "all";
  rows = data.areas.filter(a => state.status.has(statusOf(a)) && matches(a))
    .map(a => ({a,s:summarise(a)})).filter(r => r.s.n || searchAreas || state.scope === "areas").sort(SORTS[state.sort]);
  const exact = rows.findIndex(({a}) => a.id.toLowerCase() === normalized(state.search));
  if (exact > 0) rows.unshift(...rows.splice(exact,1));
  controls();
  drawPolygons();
  drawMarkers();
  drawList();
}

function world() { map.setView([8,145],map.getMinZoom(),{animate:false}); }
function focusResults() {
  if (!state.search.trim() || !rows.length) return world();
  const exact = markers.get(normalized(state.search));
  if (exact) return map.setView(exact[0].getLatLng(),5,{animate:false});
  map.fitBounds([...markers.values()].map(([m]) => m.getLatLng()),{padding:[48,60],maxZoom:5,animate:false});
}
function reset() {
  Object.assign(state,{period:"all",search:"",scope:"main",shown:new Set(major),status:new Set(STATUSES),sort:"recent"});
  $("search").value = "";
  redraw();
  world();
}

function examples() {
  const cards = clear($("examples"));
  for (const [id,ep,zone,time,sat,part] of [
    ["fid-649","fid-649_20260530","fid-649","2026-05-30T00:34","L9","live"],
    ["home-reef","GVP243080-A_20220909","GVP243080-A","2022-09-14T22:00","S2B","legacy"],
    ["fukutoku-volcanic-complex","fukutoku-volcanic-complex_20210817","fukutoku-volcanic-complex","2021-10-20T01:00","L8","live"],
  ]) {
    const a = data.byId.get(id);
    if (!a) continue;
    const img = el("img",{loading:"lazy",alt:"",src:quicklookURL(data.meta.image_base,{zone_id:zone,time,sat,part}),
      onerror:() => img.replaceWith(icon("image"))});
    cards.append(el("a",{href:link(a) + "&ep=" + ep},
      el("div",{class:"crop"},img),
      el("div",{},el("strong",{text:areaName(a)}),el("div",{class:"meta",text:time.slice(0,10) + "  ·  " +
        (sat === "S2B" ? "Sentinel-2B" : "Landsat " + sat[1])})),icon("arrow")));
  }
}

async function main() {
  [data,names] = await Promise.all([loadAreas(), aliases().catch(() => new Map())]);
  // The last day of what the list holds, not of a live record that is missing from it.
  last = lastDay(data.meta, liveMissing(data) ? null : data.liveMeta) || new Date().toISOString().slice(0,10);
  const notice = loadNotice(data, liveMissing(data));
  if (notice) document.querySelector(".map-layout").before(notice);
  map = L.map("map", {
    renderer:L.canvas({tolerance:4,padding:0.2}),zoomSnap:0.01,zoomDelta:0.75,maxZoom:11,
    maxBounds:[[-85,WEST-MARGIN],[85,WEST+360+MARGIN]], zoomControl:false, scrollWheelZoom:false,
  });
  map.attributionControl.setPrefix(false);
  L.control.zoom({position:"topright"}).addTo(map);
  function fit() {
    const size = map.getSize();
    const atWorld = !map.getZoom() || map.getZoom() <= map.getMinZoom() + 0.02;
    map.setMinZoom(Math.ceil(Math.log2(Math.max(size.x,size.y) / 256)*100)/100);
    if (atWorld) world();
  }
  fit();
  drawBase();
  placeNames();
  $("search").value = state.search;
  redraw();
  if (state.search) focusResults();
  examples();
  map.on("resize",fit);
  map.on("zoomend",() => { placeNames(); drawPolygons(); });
  loadJSON("db/aoi.geojson").then(g => {aoi = g; drawPolygons();}).catch(() => {});
  $("places").onclick = e => {
    const place = e.target.closest("button")?.dataset.place;
    if (place === "world") world();
    if (place === "jp") map.fitBounds([[20,121],[46,153]], {padding:[16,30]});
    if (place === "pac") map.fitBounds([[-34,128],[37,238]], {padding:[12,24]});
  };
  $("period").onclick = e => {
    const b = e.target.closest("button");
    if (b) { state.period = b.dataset.period; redraw(); }
  };
  $("search").oninput = e => { state.search = e.target.value; redraw(); focusResults(); };
  $("scope").onchange = e => {
    state.scope = e.target.value; state.shown = new Set(presets[state.scope]); redraw(); focusResults();
  };
  $("sort").onchange = e => { state.sort = e.target.value; redraw(); };
  wireFilters(reset);
  onLang(() => {redraw(); placeNames(); examples();});
  onTheme(redraw);
}

main().catch(err => showError($("list"),err));

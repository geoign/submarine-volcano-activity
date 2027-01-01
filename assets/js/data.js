// The areas of the site and their episodes: the archive of the first system (db/legacy/, tied to
// the areas by db/crosswalk.csv when the site is built) and the live part that the monitoring
// system writes after each scheduled run (db/live/). The live part is joined here, so that it can
// change twice a week without a rebuild of the index.

import { DB, LANG, el, loadJSON, loadCSV, t } from "./common.js?v=20";

export const LIVE = DB + "live/";
export const LEGACY = DB + "legacy/";

/** {areas, byId, meta, liveMeta, liveZones, hidden, failed}: every area with its episodes of both
 *  parts. A page still opens when a file of the live part cannot be read, but the file is named in
 *  `failed` and the page must say so (loadNotice): without db/live/index.json the map's list is the
 *  archive's alone and looks as if nothing had been seen since (2027-01-01). */
export async function loadAreas() {
  const failed = [];
  const orElse = (url, fallback) => loadJSON(url).catch((err) => {
    console.error(err);
    failed.push(url);
    return fallback;
  });
  const [index, meta, liveIndex, liveMeta, liveZones, hiddenRaw] = await Promise.all([
    loadJSON(DB + "index.json"), loadJSON(DB + "meta.json"),
    orElse(LIVE + "index.json", { zones: {} }),
    orElse(LIVE + "meta.json", null),
    orElse(LIVE + "zones.json", { zones: {}, excluded: {} }),
    orElse(DB + "legacy_hidden.json", { episodes: [], zones: {} }),
  ]);
  // Where the current monitor's record repeats the archive's (the same satellite on the same day),
  // the archive's record is not shown (the author, 2026-12-01; tools/build_site.py). The index
  // already leaves out the repeated episodes; the pages leave out the repeated passes and days.
  const hidden = new Set(hiddenRaw.episodes || []);
  const byId = new Map(index.areas.map((a) => [a.id, { ...a, episodes: [...a.episodes], liveStats: null, liveFrom: "",
    repeatZones: new Set((hiddenRaw.zones || {})[a.id] || []) }]));
  // A live zone shows under the area the build placed it in, else under the area of the same id.
  const placed = new Map();
  for (const a of byId.values()) for (const z of a.live) placed.set(z, a.id);
  for (const [z, s] of Object.entries(liveIndex.zones || {})) {
    const a = byId.get(placed.get(z) || z);
    if (!a) continue;
    if (!a.live.includes(z)) a.live.push(z);
    if (s.first_pass && (!a.liveFrom || s.first_pass < a.liveFrom)) a.liveFrom = s.first_pass;
  }
  for (const [z, s] of Object.entries(liveIndex.zones || {})) {
    const a = byId.get(placed.get(z) || z);
    if (!a) continue;
    a.episodes.push(...(s.episodes || []));
    a.liveStats = s;
  }
  for (const [z, info] of Object.entries(liveZones.zones || {})) {
    const a = byId.get(placed.get(z) || z);
    if (!a) continue;
    // A zone looked at once over a past year (Tier 3-4) does not make the area monitored.
    const st = info.check === "screening" ? "screened" : "monitored";
    if (a.status !== "monitored") a.status = st;
    if (!a.liveZone || st === "monitored") a.liveZone = info;
  }
  for (const [z, reason] of Object.entries(liveZones.excluded || {})) {
    const a = byId.get(z);
    if (a && a.status !== "monitored" && a.status !== "screened") { a.status = "excluded"; a.excluded = reason; }
  }
  const areas = [...byId.values()];
  return { areas, byId, meta, liveMeta, liveZones, hidden, failed };
}

/** Whether the episodes of the current monitor are missing from the areas. */
export function liveMissing(all) {
  return all.failed.includes(LIVE + "index.json");
}

/** What a page says when a part of the record could not be read, with a button to try again;
 *  null when everything was read. `archiveOnly`: the page shows nothing but the archive. */
export function loadNotice(all, archiveOnly = false) {
  if (!all.failed.length) return null;
  const until = (all.meta.legacy && all.meta.legacy.last_pass) || "";
  const [en, ja] = archiveOnly
    ? [`The current monitor's record could not be loaded. Only the archive, up to ${until}, is shown.`,
      `現行の監視の記録を読み込めませんでした。表示しているのは旧版の記録 (${until} まで) だけです。`]
    : ["Some of the data could not be loaded. This page may be incomplete.",
      "一部のデータを読み込めませんでした。表示が不完全な場合があります。"];
  return el("p", { class: "error", role: "alert" },
    el("span", { dataset: { langBlock: "en" }, text: en }), el("span", { dataset: { langBlock: "ja" }, text: ja }), " ",
    el("button", { type: "button", class: "text-btn", onclick: () => location.reload() },
      el("span", { dataset: { langBlock: "en" }, text: "Reload" }), el("span", { dataset: { langBlock: "ja" }, text: "再読込" })));
}

/** Whether an episode of the archive is shown: not when the current record repeats all its alerts. */
export function legacyEpisodeShown(all, e) {
  return !all.hidden.has(e.episode_id);
}

/** A test for the archive's passes of an area: false for a pass of a zone inside the area that the
 *  area's live passes repeat (the same satellite on the same day), unless it belongs to an archive
 *  episode that is still shown. */
export function legacyPassTest(all, a, livePasses) {
  const keys = new Set(livePasses.map((p) => `${p.time.slice(0, 10)}|${p.sat}`));
  return (p) => {
    if (p.episode_id && !all.hidden.has(p.episode_id)) return true;
    const z = p.zone_id.endsWith("-LS") ? p.zone_id.slice(0, -3) : p.zone_id;
    return !(a.repeatZones.has(z) && keys.has(`${p.time.slice(0, 10)}|${p.sat}`));
  };
}

/** The last day with data, of either part. */
export function lastDay(meta, liveMeta) {
  const a = (meta && meta.legacy && meta.legacy.last_pass) || "";
  const b = (liveMeta && liveMeta.last_pass) || "";
  return a > b ? a : b;
}

export function areaName(a) {
  if (!a) return "";
  const name = a.name || (LANG === "ja" ? `無名の区域 (${a.id})` : `Unnamed area (${a.id})`);
  return LANG === "ja" && a.name_ja ? a.name_ja : name;
}

export function areaAlt(a) {
  if (!a || !a.name_ja) return "";
  return LANG === "ja" ? a.name : ((a.country || "").startsWith("Japan") ? a.name_ja : "");
}

/** Crosswalk rows: zone id -> area id, for both parts. */
export async function loadCrosswalk() {
  const rows = await loadCSV(DB + "crosswalk.csv");
  const zoneArea = new Map();
  for (const r of rows) zoneArea.set(r.zone_id, r.area_id);
  return { rows, zoneArea };
}

/** The area an episode is shown under. */
export function episodeArea(e, zoneArea) {
  const z = e.zone_id || "";
  const site = z.endsWith("-LS") ? z.slice(0, -3) : z;
  if (zoneArea.has(site)) return zoneArea.get(site);
  if (e.source === "cloud") return zoneArea.get(e.volcano_id) || e.volcano_id;
  return zoneArea.get(`${e.volcano_id}-A`) || zoneArea.get(`W-${e.volcano_id}`) || e.volcano_id;
}

// The reviewers named on the area pages (zones.json "review").
const MODELS = { "claude-sonnet-5-5": "Claude Sonnet 5.5" };

/** Status line of an area whose zones were looked at once over a past year (Tier 3-4). */
export function screenedText(a) {
  const z = a.liveZone || {};
  return t("a.status.screened", { tier: a.tier, from: z.period_start || "", to: z.period_end || "" });
}

/** How the live part of an area was made: weekly, or once over a period, with the image sources and the reviewer. */
export function methodText(z) {
  if (!z || !z.check) return "";
  if (z.check !== "screening") return t("method.scheduled");
  const images = (z.images || []).join("+");
  return t("method.screening", {
    from: z.period_start || "", to: z.period_end || "",
    images: t("images." + (images || "unknown")), model: MODELS[z.review] || z.review || "",
  });
}

// The public area may have absorbed a volcano with a different historical name.
export async function aliases() {
  const [{rows}, vols] = await Promise.all([loadCrosswalk(), loadCSV(LEGACY + "volcanoes.csv")]);
  const names = new Map(vols.map(v => [v.volcano_id, [v.name, v.name_ja, v.gvp_number]]));
  const index = new Map();
  for (const r of rows) {
    if (!index.has(r.area_id)) index.set(r.area_id, new Set());
    const terms = [r.volcano_id, r.zone_id, ...(names.get(r.volcano_id) || [])];
    for (const word of terms) if (word) index.get(r.area_id).add(word);
  }
  return index;
}

export function normalized(value) {
  return value.normalize("NFKC").toLowerCase()
    .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96))
    .replace(/[\s・]+/g, "");
}

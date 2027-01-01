// Episode table: every episode of the database, filtered and sorted in the browser.

import {
  CLASSES, RANK, LANG, bi, t, el, clear, renderChrome, loadCSV, onLang, applyI18n, countryName,
  classLabel, classBadge, phenomena, fmtNum, noteText, toCSV, download, showError,
} from "./common.js?v=20";
import { $, query, fromQuery, encoded, remember, wireFilters, classChoices, filterCount } from "./filters.js?v=20";
import { aliases, normalized, loadAreas, loadCrosswalk, episodeArea, areaName, legacyEpisodeShown, LIVE, LEGACY, loadNotice } from "./data.js?v=21";

renderChrome("episodes");


const PAGE = 30;
const S = {
  q: "", y0: "", y1: "", tier: "", status: "", part: "", page: 0, sort: "start", dir: -1,
  shown: new Set(CLASSES.filter((c) => c !== "nonvolcanic")),
};
let rows = [], area = new Map(), view = [];
const areaOf = (e) => area.get(e.area_id) || { name: e.area_id, id: e.area_id };

const COLS = [
  ["volcano", "e.col.volcano", false], ["start", "e.col.start", false], ["end", "e.col.end", false],
  ["class", "e.col.class", false], ["phenomena", "e.col.phenomena", false], ["max_dw_km2", "e.col.maxdw", true],
  ["n_detect", "e.col.n", true], ["sensors", "e.col.sensors", false], ["note", "e.col.note", false],
];

function sortKey(e, key) {
  if (key === "volcano") return areaName(areaOf(e)).toLowerCase();
  if (key === "class") return RANK[e.class];
  if (key === "max_dw_km2" || key === "n_detect") return Number(e[key] || 0);
  if (key === "note") return noteText(e, "note").text;
  return e[key] || "";
}

function filter() {
  const q = normalized(S.q);
  view = rows.filter((e) => {
    if (!S.shown.has(e.class)) return false;
    if (S.phen && !e.phenomena.split("+").includes(S.phen)) return false;
    if (S.tier && e.tier !== S.tier) return false;
    if (S.status && e.review_status !== S.status) return false;
    if (S.part && e.part !== S.part) return false;
    if (S.y0 && e.end.slice(0, 4) < S.y0) return false;
    if (S.y1 && e.start.slice(0, 4) > S.y1) return false;
    if (q) {
      const v = areaOf(e);
      const hay = [...(names.get(v.id) || []), v.name, v.name_ja, v.country, countryName(v.country), e.area_id, e.volcano_id, e.episode_id, e.note_en, e.note_ja,
        e.owner_en, e.owner_ja, e.known_ref].join("\n");
      if (!normalized(hay).includes(q)) return false;
    }
    return true;
  });
  view.sort((a, b) => {
    const x = sortKey(a, S.sort), y = sortKey(b, S.sort);
    return (x < y ? -1 : x > y ? 1 : 0) * S.dir || (a.start < b.start ? 1 : -1);
  });
}

const defaults = CLASSES.filter(c => c !== "nonvolcanic");
const selectKeys = ["y0","y1","phen","tier","status","part"];
let names, base;
function syncQuery() {
  const classes = encoded(S.shown, defaults);
  const params = {q:S.q, classes, page:S.page ? S.page+1 : null,
    sort:S.sort === "start" ? null : S.sort, dir:S.dir === -1 ? null : "asc"};
  for (const k of selectKeys) params[k] = S[k] === base[k] ? null : S[k];
  remember(params);
  filterCount(["classes","part","tier","status"].filter(k => params[k]).length, Object.values(params).some(Boolean));
}
function reset() {
  for (const k of selectKeys) $(k).value = S[k] = base[k];
  $("q").value = "";
  Object.assign(S,{q:"",shown:new Set(defaults),page:0,sort:"start",dir:-1});
  draw();
}

function mobileOrder() {
  const sort = $("mobile-sort");
  clear(sort);
  for (const [key,label] of COLS) sort.append(el("option",{value:key,text:t(label)}));
  sort.value = S.sort;
  $("direction").textContent = S.dir === -1 ? "↓" : "↑";
  $("direction").setAttribute("aria-label",S.dir === -1 ? bi("Sort ascending","昇順にする") : bi("Sort descending","降順にする"));
}

function drawTable() {
  const pages = Math.max(1, Math.ceil(view.length / PAGE));
  S.page = Math.min(S.page, pages - 1);
  syncQuery();
  mobileOrder();
  $("count").textContent = t("e.count", { n: view.length.toLocaleString() });
  $("page").textContent = t("e.page", { p: S.page + 1, n: pages });
  $("prev").disabled = S.page === 0;
  $("next").disabled = S.page >= pages - 1;
  const bottom = clear($("bottom-pager"));
  bottom.hidden = pages === 1;
  for (const id of ["prev","page","next"]) {
    const item = $(id).cloneNode(true);
    item.removeAttribute("id");
    if (id !== "page") item.onclick = () => $(id).click();
    bottom.append(item);
  }
  const head = el("thead", {}, el("tr", {}, ...COLS.map(([key, label, numeric]) => el("th", { class: numeric ? "num" : null, "aria-sort": S.sort === key ? (S.dir > 0 ? "ascending" : "descending") : null },
    el("button", { type: "button", onclick: () => { if (S.sort === key) S.dir = -S.dir; else { S.sort = key; S.dir = key === "volcano" ? 1 : -1; } S.page = 0; draw(); } },
      t(label), S.sort === key ? (S.dir > 0 ? " ▲" : " ▼") : "")))));
  const body = el("tbody");
  for (const e of view.slice(S.page * PAGE, (S.page + 1) * PAGE)) {
    const v = areaOf(e);
    const note = noteText(e, "note"), owner = noteText(e, "owner");
    const cause = e.class === "nonvolcanic" && e.cause ? t("cause." + e.cause) : "";
    const text = [cause, note.fallback && LANG === "en" && cause ? "" : note.text, owner.text].filter(Boolean).join(LANG === "ja" ? "。" : ". ");
    body.append(el("tr", {},
      el("td", {}, el("a", { href: `area.html?id=${encodeURIComponent(e.area_id)}&ep=${encodeURIComponent(e.episode_id)}`, text: areaName(v) }),
        el("div", { class: "notice", style: "font-size:.78rem", text: [v.country ? countryName(v.country) : "", t("part." + e.part)].filter(Boolean).join(" · ") })),
      el("td", { class: "nowrap", text: e.start }), el("td", { class: "nowrap", text: e.end }),
      el("td", {}, classBadge(e.class), e.tier === "lowres" ? el("div", {}, el("span", { class: "tag", text: t("tier.lowres") })) : null,
        e.review_status === "human-reviewed" ? el("div", {}, el("span", { class: "tag human", text: t("status.human-reviewed") })) : null),
      el("td", { text: phenomena(e.phenomena) }),
      el("td", { class: "num", text: fmtNum(e.max_dw_km2, 2) }),
      el("td", { class: "num", text: `${e.n_detect} / ${e.n_seen}` }),
      el("td", { text: e.sensors }),
      el("td", { class:"note" }, text.length > 68 ? el("details", {},
        el("summary", {text:text.slice(0,62) + "…"}),el("p",{text})) : text)));
    [...body.lastChild.children].forEach((td,i) => { td.dataset.label = t(COLS[i][1]); });
  }
  if (!view.length) body.append(el("tr", {}, el("td", { colspan: COLS.length, text: t("e.none") })));
  clear($("table")).append(head, body);
}

function draw() {
  filter();
  classChoices(S.shown, () => { S.page = 0; draw(); });
  const filters = clear($("active-conditions"));
  for (const k of ["tier","status","part"]) if (S[k]) filters.append(el("button",{class:"chip",
    text:$(k).selectedOptions[0].text + " ×",onclick:() => { $(k).value = ""; $(k).onchange(); }}));
  if (encoded(S.shown,defaults)) filters.append(el("button",{class:"chip",
    text:([...S.shown].map(c => classLabel(c,true)).join(" · ") || bi("No classes","区分未選択")) + " ×",
    onclick:() => { S.shown = new Set(defaults); S.page = 0; draw(); }}));
  drawTable();
}

async function main() {
  const [legacy, live, all, cross] = await Promise.all([loadCSV(LEGACY + "episodes.csv"), loadCSV(LIVE + "episodes.csv", { optional: true }),
    loadAreas(), loadCrosswalk()]);
  const notice = loadNotice(all);
  if (notice) $("active-conditions").before(notice);
  rows = [...legacy.map((e) => ({ ...e, part: "legacy" })), ...live.map((e) => ({ ...e, part: "live" }))]
    .map((e) => ({ ...e, area_id: episodeArea(e, cross.zoneArea) }))
    .filter((e) => e.part === "live" || legacyEpisodeShown(all, e));
  area = all.byId;
  const years = [...new Set(rows.flatMap((e) => [e.start.slice(0, 4), e.end.slice(0, 4)]))].sort();
  names = await aliases().catch(() => new Map());
  base = {y0:years[0],y1:years.at(-1),tier:"",part:"",status:"",phen:""};
  $("phen").append(el("option",{value:"",dataset:{i18n:"e.allPhen"}}));
  for (const k of [...new Set(rows.flatMap(e => e.phenomena.split("+")).filter(Boolean))].sort()) {
    $("phen").append(el("option",{value:k,dataset:{i18n:"ph."+k}}));
  }
  applyI18n(document);
  for (const k of selectKeys) {
    const input = $(k);
    if (k === "y0" || k === "y1") input.append(...years.map(y => el("option",{value:y,text:y})));
    const value = query.get(k);
    input.value = S[k] = [...input.options].some(o => o.value === value) ? value : base[k];
    input.onchange = () => {
      S[k] = input.value;
      if (S.y0 > S.y1) {
        const other = k === "y0" ? "y1" : "y0";
        $(other).value = S[other] = S[k];
      }
      S.page = 0;
      draw();
    };
  }
  if (S.y0 > S.y1) $("y1").value = S.y1 = S.y0;
  S.shown = fromQuery("classes", CLASSES, defaults);
  if (COLS.some(([key]) => key === query.get("sort"))) S.sort = query.get("sort");
  S.dir = query.get("dir") === "asc" ? 1 : -1;
  S.page = Math.max(0,(parseInt(query.get("page"),10) || 1) - 1);
  $("q").value = S.q = query.get("q") || "";
  $("q").oninput = e => { S.q = e.target.value; S.page = 0; draw(); };
  $("mobile-sort").onchange = e => { S.sort = e.target.value; S.page = 0; draw(); };
  $("direction").onclick = () => { S.dir = -S.dir; S.page = 0; draw(); };
  wireFilters(reset);
  $("prev").addEventListener("click", () => { S.page--; drawTable(); window.scrollTo({ top: 0 }); });
  $("next").addEventListener("click", () => { S.page++; drawTable(); window.scrollTo({ top: 0 }); });
  $("download").addEventListener("click", () => {
    const cols = Object.keys(rows[0]);
    const out = view.map((e) => ({ ...e }));
    download("episodes_filtered.csv", toCSV(["area", ...cols], out.map((e) => ({ area: areaOf(e).name || e.area_id, ...e }))));
  });
  onLang(() => { applyI18n(document); draw(); });
  draw();
}

main().catch((err) => showError($("table").parentNode, err));

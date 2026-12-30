import { bi, el, clear, add, onLang, renderChrome, loadCSV, showError } from "./common.js?v=20";
import { folder, areas, reviewCard } from "./four.js?v=1";

const $ = id => document.getElementById(id);
const a = (href, label) => el("a", {href}, label);
const p = (en, ja, cls = "") => el("p", {class:cls}, bi(en, ja));
const links = (...ls) => el("div", {class:"links"}, ...ls);
const base = "https://gis.ikgm.net/submvolc/fig/retrospective-20261230/";
const imageLink = (name, en, ja) => a(base + name + ".jpg", bi(en,ja));
const labels = {
  open:["Local offshore colour", "沖合の局所変色"], bay:["Bay / coastal feature", "湾内・沿岸の所見"],
  front:["Broad colour change", "広域の海色変化"], reef:["Band near reef", "岩礁付近の帯"],
  hold:["Unresolved", "要確認"], negative:["No clear anomaly", "明瞭な異常なし"], blocked:["Unreadable", "判読困難"]
};
const readings = {
  possible:["Possible", "可能性あり"], strong:["Distinct", "明瞭"], none:["None", "なし"], unusable:["Unreadable", "判読困難"],
  partial:["partial view", "一部視認"], clear:["clear view", "良好"], blocked:["obscured", "視認不可"]
};
const views = {
  A:["Standard", "通常"], B:["Alternate contrast", "別階調"], C:["Diagnostics", "追加精査"],
  D:["Correction comparison", "大気補正の比較"], wide:["Wide view", "広域"]
};
const term = key => bi(...labels[key]);
const name = id => bi(...areas[id].name);
const keys = Object.keys(areas);
const anchor = () => location.hash.slice(1);
const observer = areas.niuatahi.example;
function overview() {
  const title = bi("Four-area retrospective", "4区域の遡及調査");
  document.title = title + " · Submarine Volcano Activity Database";
  add(clear($("intro")), a("validation.html#history", bi("← Image review and validation", "← 衛星画像の再判読と検証")),
    el("h1", {}, title),
    p("Landsat and Sentinel-2 · 1972–2026 · Snapshot of 30 December 2026 · Observation times in UTC",
      "Landsat・Sentinel-2　1972–2026年　｜　2026年12月30日集計　｜　撮影日時はUTC", "notice"),
    p("First-stage screening flagged 149 of 10,407 passes. Among 83 new candidates, four show coastal or reef features, three remain unresolved, 63 show no clear anomaly and 13 are unreadable. No new feature was confirmed to have a volcanic origin.",
      "延べ10,407通過のうち一次候補149件を判読しました。新規83件の内訳は沿岸・岩礁の所見4件、要確認3件、陰性63件、判読困難13件です。新たに火山起源を確認できたものはありません。", "lead"),
    links(a("#records",bi("Search 149 observations","149件を検索")), a("#"+observer,bi("Observer decision · Niuatahi","Niuatahiの裁定")),
      a("#files",bi("Download tables","集計とCSV"))),
    el("div", {class:"grid-four"}, keys.map(reviewCard)),
    el("details", {class:"method"}, el("summary", {}, bi("How to read the results", "判読方法と限界")),
      p("We kept 66 earlier candidates and screened 7,381 passes, including two repeats matched by orbit. Screening added 68 regular and 15 supplementary candidates. S2 and S3 in the level field indicate supplementary tests on seven Landsat MSS and eight Sentinel-2 top-of-atmosphere products. The levels are distinct from product processing levels.",
        "既存候補66件に加え、再処理2件を含む7,381通過を一次検出し、通常68件、補助15件を追加しました。補助はMSS 7件とSentinel-2大気上端反射率8件で、検出レベルは衛星の処理レベルとは別です。"),
      p("Codex (GPT-6.3 Astra) read each candidate twice without the earlier verdicts, including negative Landsat readings. It inspected 135 again. Repeat readings are not independent verification. Only one observation received an observer decision in this study.",
        "過去の判定を伏せてCodex（GPT-6.3 Astra）が全候補を2回判読し、135件を追加精査しました。Landsatの陰性も再確認しました。同じモデルの再判読であり、今回の観測者裁定は1件です。"),
      p("All 149 results describe the visible scene, not an eruption classification. Unflagged passes were not visually reviewed. Data gaps, cloud and seasonal ice limit coverage. Neither Tonga area had an A or B pass in 1979–1998. Routine alerts and episode classes are unchanged.",
        "判定は画像上の所見です。候補外の画像は判読していません。欠測や雲、氷雪があり、トンガの両区域では1979～1998年に視認A・Bの通過がありません。通常監視の警報・事例分類は変更していません。")));
  add(clear($("files")), el("h2", {}, bi("Tables and images", "集計と画像")),
    p("Final results for all 149 candidates include 18 unresolved and 22 unreadable passes. The inventory includes unscreenable passes. An empty result means no image reading.",
      "全149件のうち要確認18件、判読困難22件です。全通過の表には有効画素のない通過も含みます。最終判定の空欄は判読対象外です。"),
    links(a(folder+"candidates.csv",bi("149 candidates · CSV","候補と裁定149件 · CSV")),
      a(folder+"annual.csv",bi("Annual counts · CSV","年別集計 · CSV")),
      a(folder+"passes.csv",bi("10,407 passes · CSV","全10,407通過 · CSV")),
      a("https://github.com/geoign/submarine-volcano-activity/blob/main/docs/DATA.md#four-area-retrospective",bi("Data dictionary","項目の説明"))),
    p("Modified Landsat images courtesy of the U.S. Geological Survey. Contains modified Copernicus Sentinel data (2015–2026).",
      "画像は米国地質調査所（USGS）のLandsatデータおよびCopernicus Sentinelデータ（2015～2026年）を加工しました。","notice"));
}

function evidence(r) {
  const decision = !!r.observer_jst;
  const id = r.pass_id;
  const preview = base + (decision ? "ni10mark" : "A/" + id) + ".jpg";
  const extra = [];
  if (decision) extra.push(imageLink("ni10mark","Marked detail","対象の斑"),imageLink("ni10","Without marks","拡大原図"),imageLink("compareN","Compare dates","別日比較"));
  if (r.area_id === "moekeshiwan") extra.push(imageLink("bay","Bay comparison","湾内の比較"));
  if (id === "moekeshiwan_19971002_L5_104") extra.push(imageLink("bay97","Aligned shore","海岸線の位置合わせ"));
  if (r.area_id === "kyurokujima") extra.push(imageLink("older","Reef · 2014–2023","岩礁 2014–2023年"),imageLink("reef","Reef · 2026","岩礁 2026年"));
  const title = name(r.area_id) + " · " + r.time.replace("T"," ") + " UTC · " + r.sat;
  const matches = ["A","B","C"].filter(code => r[code+"_match"]).map(code =>
    el("div", {class:"match"}, code + " · " + bi(...views[code]) + "　" + bi(...readings[r[code+"_match"]]) +
      " (" + bi(...readings[r[code+"_visibility"]]) + ")"));
  return el("div",{class:"evidence"},
    el("div",{}, el("a",{href:preview},el("img",{src:preview,alt:title + " · " + (decision ? bi("Marked patch","該当箇所") : "A")})),
      links(...r.views.split("|").map(v => imageLink(v + "/" + id, v + " · " + views[v][0],v + " · " + views[v][1]))),links(...extra)),
    el("div",{},el("h3",{},title),
      decision ? el("div",{class:"decision"},
        el("strong",{},bi("Observer decision · No discoloured water", "観測者裁定 · 変色水は陰性")),
        p(r.note_en,r.note_ja),
        el("div",{class:"notice"},r.observer_jst + " JST · " + bi("Initial reading","裁定前") + " " + term(r.initial) + " → " + term(r.final)))
      : el("div",{},el("strong",{},term(r.final)),r.note_en && p(r.note_en,r.note_ja)),
      decision && p("Patch A in the enlargement lies about 3.7 km from the detection centre. Codex flagged it as possible three times and Gemini 4 Neon favoured discoloured water. The observer decision takes precedence.",
        "拡大図の斑Aは自動検出中心から約3.7 km離れています。Codexは3回とも可能性を残し、Gemini 4 Neonは変色水を有力としました。最終判定は観測者の裁定に従います。"),
      p("AI readings of the visible feature", "画像上の所見に対するAIの判読", "explain"),matches,
      el("details", {}, el("summary",{},bi("Product identifiers", "衛星プロダクトID")),
        r.products.split("|").map(s => el("div",{class:"notice"},s))),
      links(a("#"+id,bi("Link to this observation","この判読へのリンク")),
        a("area.html?id="+r.area_id+"#validation",bi("Area record","区域ページ")))));
}

function entry(r) {
  const node = el("details",{class:"entry",id:r.pass_id},el("summary",{},
    el("b",{},r.time.slice(0,10)),el("span",{},name(r.area_id)),el("span",{},r.sat + " · " + r.level.replace(/^S/,bi("Aux ","補"))),
    el("b",{},term(r.final)),el("span",{},r.observer_jst ? bi("Observer","裁定あり") : r.screen === "new" ? bi("New","新規") : bi("Earlier","既存"))));
  node.addEventListener("toggle",() => {
    if (node.open && node.children.length === 1) node.append(evidence(r));
  });
  return node;
}
function draw(rows) {
  overview();
  const params = new URLSearchParams(location.search);
  const choose = (key,label,options) => {
    const menu = el("select",{id:key,"aria-label":label},el("option",{value:""},label),
      options.map(([value,text])=>el("option",{value},text)));
    if (options.some(([v])=>v===params.get(key))) menu.value=params.get(key);
    return menu;
  };
  const area = choose("area",bi("All areas","全区域"),keys.map(k=>[k,name(k)]));
  const result = choose("result",bi("All results","全判定"),Object.keys(labels).map(k=>[k,term(k)]));
  const set = choose("set",bi("All records","全記録"),[["new",bi("New","新規")],["existing",bi("Earlier","既存")],
    ["supplementary",bi("Supplementary","補助検出")],["observer",bi("Observer decision","観測者裁定")]]);
  const sat = choose("sat",bi("All satellites","全衛星"),[["landsat","Landsat"],["sentinel","Sentinel-2"]]);
  const placeholder = bi("Date or pass ID","日付・観測キー");
  const q = el("input",{type:"search",id:"q",placeholder,"aria-label":placeholder,value:params.get("q")||""});
  const inputs = [area,result,set,sat,q];
  const status = el("p",{class:"notice",id:"total","aria-live":"polite"});
  const list = el("div",{id:"entries"});
  const reset = el("button",{type:"button"},bi("Reset","解除"));
  add(clear($("records")),el("h2",{},bi("Candidate observations","一次候補の判読記録")),
    el("div",{class:"filters"},inputs,reset),status,list);
  function update(replace) {
    if (replace) {
      const url = new URL(location.href);
      for (const input of inputs) {
        if (input.value) url.searchParams.set(input.id,input.value);
        else url.searchParams.delete(input.id);
      }
      url.hash = "records";
      history.replaceState(history.state,"",url);
    }
    const shown = rows.filter(r => (!area.value || area.value === r.area_id) &&
      (!result.value || result.value === r.final) &&
      (!set.value || set.value === r.screen || set.value === r.source || (set.value === "observer" && r.observer_jst)) &&
      (!sat.value || (sat.value === "sentinel") === (r.sensor === "Sentinel-2")) &&
      (r.time+" "+r.pass_id).toLowerCase().includes(q.value.trim().toLowerCase()));
    status.textContent = shown.length + " / " + rows.length + bi(" · Select a row for images and readings.","件　行を開くと画像と判読結果が表示されます。");
    add(clear(list),...shown.map(entry));
    if (!shown.length) list.append(p("No matching observations.","該当する判読記録はありません。"));
  }
  function clearFilters() { for (const input of inputs) input.value = ""; }
  reset.onclick = () => {clearFilters();update(true);};
  for (const input of inputs) input.oninput = () => update(true);
  update(false);
  function jump() {
    const id = anchor();
    if (!id) return;
    if (rows.some(r=>r.pass_id===id)) {
      if (!$(id)) {
        clearFilters();
        update(false);
        const url = new URL(location.href);
        for (const f of inputs) url.searchParams.delete(f.id);
        history.replaceState(history.state,"",url);
      }
      $(id).open = true;
    } else if (id !== "records" && id !== "files") return;
    $(id).scrollIntoView();
  }
  window.onhashchange = jump;
  jump();
}
renderChrome("validation");
loadCSV(folder+"candidates.csv").then(rows=>{
  rows.sort((a,b)=>b.time.localeCompare(a.time));
  draw(rows);
  onLang(()=>draw(rows));
}).catch(err=>showError($("intro"),err));

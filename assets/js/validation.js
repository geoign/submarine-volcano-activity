// Independent snapshot. A missing supplement must never block the regular area page.
import { DB, LANG, el, clear, add, onLang, renderChrome, loadCSV, loadJSON, quicklookURL, showError } from "./common.js?v=20";
import { aliases, normalized, areaName } from "./data.js?v=21";
import { areas as four, reviewCard } from "./four.js?v=1";

const root = DB + "validation/";
const $ = (key) => document.getElementById(key);
const bi = (en, ja) => LANG === "ja" ? ja : en;
const text = (tag, s, cls) => el(tag, { class: cls, text: s });
const link = (href, label) => el("a", { href, text: label });
const csv = (file) => loadCSV(root + file + ".csv");
const july = "survey-2026-07.html";
const june = "survey-2026-06.html";
const may = "survey-2026-05.html";
const april = "survey-2026-04.html";
const march = "survey-2026-03.html";
const february = "survey-2026-02.html";
const january = "survey-2026-01.html";
const august = "survey-2026-08.html";
const september = "survey-2026-09.html";
const october = "survey-2026-10.html";
const november = "survey-2026-11.html";
const december = "survey-2026-12.html";
const url = (id) => "area.html?id=" + encodeURIComponent(id) + "#validation";
const title = () => bi("Image review and validation", "衛星画像の再判読と検証");
function table(head, rows) {
  const tr = (row, tag) => el("tr", {}, row.map((x) => el(tag, {}, x)));
  return el("div", { class: "table-wrap" }, el("table", { class: "data" },
    el("thead", {}, tr(head, "th")), el("tbody", {}, rows.map((r) => tr(r, "td")))));
}

function historyBlock() {
  return el("div", { class: "card" },
    el("h3", {}, link(url("fid-649"), "fid-649"), " · 1972-09-08 – 2026-12-25"),
    text("p", bi(
      "Of 2,519 images on 2,264 days, the only apparent anomaly retained after review was discoloured water on 30 May 2026 (Landsat 9). The feature on 8 November 1986 was scan striping. The review does not establish an eruption.",
      "2,264日分の2,519枚を調べ、変色水の異常とみられたのは2026年5月30日（Landsat 9）のみでした。1986年11月8日は走査縞です。噴火の有無は確定できません。"), "summary"),
    text("p", bi(
      "Visibility was insufficient in 1,870 images and partial in 439. Dates without a usable view remain unresolved.",
      "1,870枚は判読不能、439枚は一部のみ判読できました。海面の見えない期間の状況は不明です。"), "notice"),
    link(root + "fid-649.csv", bi("Image inventory and review outcomes (CSV)", "画像目録と判定（CSV）")));
}

function overview(rows, scores, areas, names) {
  const previous = $("directory").querySelector("input")?.value || "";
  document.title = title() + " · " + document.title.split(" · ").pop();
  add(clear($("history")), text("h2", bi("Historical reviews", "遡及調査")),
    el("div", {class:"card", id:"december-2026"},
      el("h3", {}, link(december,bi("1–29 December 2026 · Tier 3 and 4", "2026年12月1～29日 · Tier 3・4の調査"))),
      text("p", bi("75 candidates from 5,303 passes. The observer recorded discoloured water on two dates, both of uncertain origin, and attributed green water in Ata Caldera on two dates to coastal shallows. Two other readings remain tentative.",
        "5,303通過のうち75件を判読しました。観測者は2件を変色水と裁定し、火山性は不明としました。阿多カルデラの2件は沿岸の浅瀬と裁定しました。ほか2件を変色水候補として記録しています。"),"summary"),
      el("div",{class:"jumps"},link(december+"#isla-darwin_20261229_S2B_40","Isla Darwin · 12/29"),
        link(december+"#balintang_20261217_S2B_3","Balintang · 12/17"),
        link(december+"?result=water#records",bi("Two tentative observations","変色水候補2件")),
        link(december+"#files",bi("Coverage and tables","観測範囲とCSV")))),
    el("div", {class:"card", id:"november-2026"},
      el("h3", {}, link(november,bi("November 2026 · Tier 3 and 4","2026年11月 · Tier 3・4の調査"))),
      text("p",bi("43 candidates from 6,134 passes. The observer attributed discoloured water and pumice seen on 20 and 22 November to the Pelorus Reef eruption.",
        "6,134通過のうち43件を判読しました。観測者は20日と22日の変色水と軽石ラフトをペロラス礁の噴火によるものと判定しました。"),"summary"),
      el("div",{class:"jumps"},link(november+"#fid-442_20261120_L8_070","fid-442 · 11/20"),
        link(november+"#ata_20261122_S2B_86", "Ata · 11/22"),
        link(november+"#fid-405_20261122_S2B_86", "fid-405 · 11/22"),
        link(november+"#files",bi("Coverage and tables","観測範囲とCSV")))),
    el("div", {class:"card", id:"october-2026"},
      el("h3", {}, link(october,bi("October 2026 · Tier 3 and 4","2026年10月 · Tier 3・4の調査"))),
      text("p",bi("57 candidates from 6,581 passes. The observer identified mainland river runoff at Moutohora Island. The pale patch in the Senkaku Islands is attributed to shallows at the charted rock Tobise.",
        "6,581通過のうち57件を判読しました。観測者はMoutohora島の濁りを本土からの河川流出によるものと判定しました。尖閣諸島の淡い水色の斑点は岩礁の飛瀬の浅瀬と判定しました。"),"summary"),
      el("div",{class:"jumps"},link(october+"#moutohora-island_20261016_S2B_129",bi("Moutohora Island · 10/16","Moutohora島 · 10/16")),
        link(october+"#senkaku-islands_20261030_L9_116",bi("Senkaku Islands · 10/30","尖閣諸島 · 10/30")),
        link(october+"#files",bi("Coverage and tables","観測範囲とCSV")))),
    el("div", {class:"card", id:"september-2026"},
      el("h3", {}, link(september,bi("September 2026 · Tier 3 and 4","2026年9月 · Tier 3・4の調査"))),
      text("p",bi("67 candidates from 6,194 passes. The observer considers the streaks between Saint Lucia and Saint Vincent more likely to be floating Sargassum than volcanic material.",
        "6,194通過のうち67件を判読しました。セントルシア島とセントビンセント島の間の筋について、観測者は火山性の浮遊物よりもホンダワラ類の可能性が高いとみています。"),"summary"),
      el("div",{class:"jumps"},link(september+"#fid-676_20260906_L9_001",bi("6 September · fid-676","9月6日 · fid-676")),
        link(september+"#garove-island_20260919_S2B_16",bi("19 September · Garove","9月19日 · ガロベ島")),
        link(september+"#files",bi("Coverage and tables","観測範囲とCSV")))),
    el("div", {class:"card", id:"august-2026"},
      el("h3", {}, link(august,bi("August 2026 · Tier 3 and 4","2026年8月 · Tier 3・4の調査"))),
      text("p",bi("66 candidates from 6,366 passes. The observer favours floating Sargassum at fid-676. The pale patch in the Senkaku Islands coincides with the charted rock Tobise.",
        "6,366通過のうち66件を判読しました。fid-676の浮遊物はホンダワラ類の可能性が高いとみられます。尖閣諸島の淡い水色の斑点は岩礁の飛瀬の浅瀬と判定されました。"),"summary"),
      el("div",{class:"jumps"},link(august+"#fid-676_20260805_L9_001",bi("5 August · fid-676","8月5日 · fid-676")),
        link(august+"#senkaku-islands_20260803_L8_116",bi("3 August · Senkaku Islands","8月3日 · 尖閣諸島")),
        link(august+"#files",bi("Coverage and tables","観測範囲とCSV")))),
    el("div", {class:"card", id:"july-2026"},
      el("h3", {}, link(july,bi("July 2026 · Tier 3 and 4","2026年7月 · Tier 3・4の調査"))),
      text("p",bi("60 candidates from 6,108 passes. The pale patch in the Senkaku Islands coincides with the charted rock Tobise. Pale green water in Ata Caldera keeps to the coastal shallows.",
        "6,108通過のうち60件を判読しました。尖閣諸島の淡い水色の斑点は、地図にある岩礁の飛瀬と重なります。阿多カルデラの淡い緑の海面は沿岸の浅瀬とみられます。"),"summary"),
      el("div",{class:"jumps"},link(july+"#senkaku-islands_20260720_S2B_3",bi("20 July · Senkaku Islands","7月20日 · 尖閣諸島")),
        link(july+"#ata-caldera_20260714_L9_112",bi("14 July · Ata Caldera","7月14日 · 阿多カルデラ")),
        link(july+"#files",bi("Coverage and tables","観測範囲とCSV")))),
    el("div", {class:"card", id:"june-2026"},
      el("h3", {}, link(june,bi("June 2026 · Tier 3 and 4","2026年6月 · Tier 3・4の調査"))),
      text("p",bi("40 candidates from 6,038 passes. The observer identified the pale brown rafts in the Bismarck Sea on 4 and 9 June as pumice from the Titan Ridge eruption.",
        "6,038通過のうち40件を判読しました。観測者は、ビスマルク海の6月4日と9日の画像に写った淡褐色の漂流物を、タイタン海嶺の噴火で出た軽石と判定しました。"),"summary"),
      el("div",{class:"jumps"},link(june+"#fid-568_20260604_S2B_59",bi("4 June · Bismarck Sea","6月4日 · ビスマルク海")),
        link(june+"#moutohora-island_20260603_S2C_129",bi("3 June · Moutohora Island","6月3日 · モウトホラ島")),
        link(june+"#files",bi("Coverage and tables","観測範囲とCSV")))),
    el("div", {class:"card", id:"may-2026"},
      el("h3", {}, link(may,bi("May 2026 · Tier 3 and 4","2026年5月 · Tier 3・4の調査"))),
      text("p",bi("71 candidates from 6,282 passes. The observer identified the pale brown rafts in the Bismarck Sea on 25 May as pumice from the Titan Ridge eruption.",
        "6,282通過のうち71件を判読しました。観測者は、ビスマルク海の5月25日の画像に写った淡褐色の漂流物を、タイタン海嶺の噴火で出た軽石と判定しました。"),"summary"),
      el("div",{class:"jumps"},link(may+"#fid-568_20260525_S2B_59",bi("25 May · Bismarck Sea","5月25日 · ビスマルク海")),
        link(may+"#moutohora-island_20260524_S2C_129",bi("24 May · Moutohora Island","5月24日 · モウトホラ島")),
        link(may+"#files",bi("Coverage and tables","観測範囲とCSV")))),
    el("div", {class:"card", id:"april-2026"},
      el("h3", {}, link(april,bi("April 2026 · Tier 3 and 4","2026年4月 · Tier 3・4の調査"))),
      text("p",bi("52 candidates from 5,782 passes, without clear evidence of volcanic discoloration or pumice. Turbid water covered the Bay of Plenty and the Hauraki Gulf after Cyclone Vaianu.",
        "5,782通過のうち52件を判読しました。火山性の変色水や軽石と判断できる証拠は得られませんでした。サイクロン・ヴァイアヌの通過後、プレンティ湾とハウラキ湾では濁った水が広がっていました。"),"summary"),
      el("div",{class:"jumps"},link(april+"#rungapapa-knoll_20260414_S2C_129",bi("14 April · Bay of Plenty","4月14日 · プレンティ湾")),
        link(april+"#new-hebrides-arc-16-99s_20260407_L8_081",bi("7 April · off Tongariki, Vanuatu","4月7日 · バヌアツのトンガリキ島沖")),
        link(april+"#files",bi("Coverage and tables","観測範囲とCSV")))),
    el("div", {class:"card", id:"march-2026"},
      el("h3", {}, link(march,bi("March 2026 · Tier 3 and 4","2026年3月 · Tier 3・4の調査"))),
      text("p",bi("48 candidates from 5,849 passes, without clear evidence of volcanic discoloration or pumice. Pale water off Bridgeman Island on 28 March left the shore, as on earlier days.",
        "5,849通過のうち48件を判読しました。火山性の変色水や軽石と判断できる証拠は得られませんでした。3月28日のブリッジマン島の淡い水は、それまでの月と同じ岸から出ていました。"),"summary"),
      el("div",{class:"jumps"},link(march+"#bridgeman-island_20260328_S2B_95",bi("28 March · Bridgeman Island","3月28日 · ブリッジマン島")),
        link(march+"#fid-64_20260308_S2C_29",bi("8 March · fid-64","3月8日 · fid-64")),
        link(march+"#files",bi("Coverage and tables","観測範囲とCSV")))),
    el("div", {class:"card", id:"february-2026"},
      el("h3", {}, link(february,bi("February 2026 · Tier 3 and 4","2026年2月 · Tier 3・4の調査"))),
      text("p",bi("36 candidates from 5,386 passes, without clear evidence of volcanic discoloration or pumice. Green filaments on two dates, one of them in the Lau Basin, are probably floating plankton or algae.",
        "5,386通過のうち36件を判読しました。火山性の変色水や軽石と判断できる証拠は得られませんでした。ラウ海盆など2件に写る緑の筋は浮遊するプランクトンか藻類とみられます。"),"summary"),
      el("div",{class:"jumps"},link(february+"#fid-60_20260213_L9_070",bi("13 February · Lau Basin","2月13日 · ラウ海盆")),
        link(february+"#fid-456_20260213_L9_070",bi("13 February · fid-456","2月13日 · fid-456")),
        link(february+"#files",bi("Coverage and tables","観測範囲とCSV")))),
    el("div", {class:"card", id:"january-2026"},
      el("h3", {}, link(january,bi("January 2026 · Tier 3 and 4","2026年1月 · Tier 3・4の調査"))),
      text("p",bi("39 candidates from 6,295 passes, without clear evidence of volcanic discoloration or pumice. A ring 1.9 km across on the seabed shows through the sea at fid-433, in the northern Tonga arc.",
        "6,295通過のうち39件を判読しました。火山性の変色水や軽石と判断できる証拠は得られませんでした。北トンガ弧のfid-433では、海底にある直径1.9 kmの輪が透けて写っています。"),"summary"),
      el("div",{class:"jumps"},link(january+"#fid-433_20260121_L9_069",bi("21 January · fid-433","1月21日 · fid-433")),
        link(january+"#fid-632_20260121_L8_102",bi("21 January · off Urup","1月21日 · ウルップ島沖")),
        link(january+"#files",bi("Coverage and tables","観測範囲とCSV")))),
    el("div", {class:"card"},
      el("h3", {}, link("retrospective.html", bi("Four areas · 1972–2026", "4区域の遡及調査 · 1972–2026年"))),
      text("p", bi("Of 10,407 Landsat and Sentinel-2 passes, 149 were flagged and reviewed. None of the 83 new candidates was confirmed to be volcanic.",
        "LandsatとSentinel-2の延べ10,407通過から一次候補149件を判読しました。新規83件で火山起源を確認できたものはありません。"), "summary"),
      el("div", {class:"jumps"}, Object.keys(four).map(id => link("retrospective.html?area=" + id + "#records", bi(...four[id].name)))),
      link("retrospective.html#" + four.niuatahi.example, bi("Niuatahi · observer decision on the 1 May 2025 image", "Niuatahi · 2025年5月1日の画像に対する裁定"))),
    historyBlock());
  const study = $("scores").querySelector("select")?.value || new URLSearchParams(location.search).get("study");
  const box = clear($("scores"));
  const groups = [
    ["main", bi("Original · 145", "主比較 145件")],
    ["extended", bi("Extended · 175", "拡張 175件")],
    ["standard", bi("Recheck · 50", "再判読 50件")],
    ["adjusted", bi("Adjusted · 50", "表示調整後 50件")],
  ];
  const select = el("select", { "aria-label": bi("Study", "試験") },
    groups.map(([key, name]) => el("option", { value: key, text: name })));
  const results = el("div", { "aria-live": "polite" });
  const draw = () => {
    const current = new URL(location.href);
    if (select.value === "main") current.searchParams.delete("study");
    else current.searchParams.set("study",select.value);
    if (current.href !== location.href) history.replaceState(history.state,"",current);
    const items = scores.filter((x) => x.scope === select.value || x.variant === select.value);
    add(clear(results), table([bi("Model", "モデル"), bi("Agreement", "一致率"), bi("Detected", "候補検出"),
      bi("False positives", "誤検出"), bi("Unusable", "判読不能")], items.map((x) =>
      [x.model, x.matches + "/" + x.n + " (" + (100 * x.matches / x.n).toFixed(1) + "%)",
        x.detected + "/" + x.candidates, x.false_positive + "/" + x.controls, x.unusable])));
  };
  if (groups.some(([key]) => key === study)) select.value = study;
  select.onchange = draw;
  add(box, el("div", { class: "filters" }, select), results);
  draw();
  const directory = clear($("directory"));
  const counts = new Map();
  for (const item of rows) {
    if (!counts.has(item.area_id)) counts.set(item.area_id, new Set());
    counts.get(item.area_id).add(item.pass_id);
  }
  const entries = areas.filter((a) => counts.has(a.id)).sort((a, b) => areaName(a).localeCompare(areaName(b), LANG));
  const query = el("input", { type: "search", placeholder: bi("Name, area ID, date or test ID", "区域名・区域ID・日付・試験ID"),
    "aria-label": bi("Find an area", "区域の検索") });
  query.value = previous;
  const list = el("div", { style: "max-height: 26rem; overflow: auto" });
  const update = () => {
    const q = normalized(query.value);
    const ids = new Set(rows.filter((r) => [r.id, r.zone_id, r.time, r.pass_id].some((v) => normalized(v).includes(q))).map((r) => r.area_id));
    const found = entries.filter((a) => ids.has(a.id) || [a.id, a.name, a.name_ja, ...(names.get(a.id) || [])].some(v => normalized(v || "").includes(q)));
    if (!found.length) {
      clear(list).append(text("p", bi("No matching areas.", "条件に合う区域がありません。"), "notice"));
      return;
    }
    add(clear(list), table([bi("Area", "区域"), "ID", bi("Distinct passes", "区域ごとの通過数")],
      found.map((a) => [link(url(a.id), areaName(a)), a.id, counts.get(a.id).size])));
  };
  query.oninput = update;
  add(directory, text("h2", bi("Review by area", "区域別の判読記録")),
    text("p", bi("The 24 pilot tests, 228 audited cases, 50 rechecks and 15 focused observations cover 280 distinct passes in 101 areas. Historical inventories are separate.",
    "試行24件、照合228件、再判読50件、重点調査15件は、重複を除くと101区域の280通過です。遡及調査は別集計です。"), "summary"),
    el("div", { class: "filters" }, query), list);
  update();
  const downloads = [
    ["observations", "Tests and reference labels", "試験と観測別の採点基準"],
    ["dates", "Dates in the review notes", "原記録の日付と該当通過"],
    ["readings", "Model readings", "モデル別の回答"],
    ["focused", "Water and ring waves", "変色と同心円状の波紋"],
    ["scores", "Comparison counts", "比較の集計"],
    ["fid-649", "fid-649 inventory", "fid-649 画像目録"],
    ["four/candidates", "Four areas · candidates and decisions", "4区域の候補と裁定"],
    ["four/annual", "Four areas · annual coverage", "4区域の年別集計"],
    ["four/passes", "Four areas · all passes", "4区域の全通過"],
    ["2026-11/candidates", "November 2026 · readings and decisions", "2026年11月の判読と裁定"],
    ["2026-11/passes", "November 2026 · all passes", "2026年11月の全通過"],
    ["2026-10/candidates", "October 2026 · readings and decisions", "2026年10月の判読と裁定"],
    ["2026-10/passes", "October 2026 · all passes", "2026年10月の全通過"],
    ["2026-09/candidates", "September 2026 · readings", "2026年9月の判読"],
    ["2026-09/passes", "September 2026 · all passes", "2026年9月の全通過"],
    ["2026-08/candidates", "August 2026 · readings", "2026年8月の判読"],
    ["2026-08/passes", "August 2026 · all passes", "2026年8月の全通過"],
    ["2026-07/candidates", "July 2026 · readings", "2026年7月の判読"],
    ["2026-07/passes", "July 2026 · all passes", "2026年7月の全通過"],
    ["2026-06/candidates", "June 2026 · readings and decisions", "2026年6月の判読と裁定"],
    ["2026-06/passes", "June 2026 · all passes", "2026年6月の全通過"],
    ["2026-05/candidates", "May 2026 · readings and decisions", "2026年5月の判読と裁定"],
    ["2026-05/passes", "May 2026 · all passes", "2026年5月の全通過"],
    ["2026-04/candidates", "April 2026 · readings", "2026年4月の判読"],
    ["2026-04/passes", "April 2026 · all passes", "2026年4月の全通過"],
    ["2026-03/candidates", "March 2026 · readings", "2026年3月の判読"],
    ["2026-03/passes", "March 2026 · all passes", "2026年3月の全通過"],
    ["2026-02/candidates", "February 2026 · readings", "2026年2月の判読"],
    ["2026-02/passes", "February 2026 · all passes", "2026年2月の全通過"],
    ["2026-01/candidates", "January 2026 · readings", "2026年1月の判読"],
    ["2026-01/passes", "January 2026 · all passes", "2026年1月の全通過"],
    ["2026-12/candidates", "December 2026 · readings and decisions", "2026年12月の判読と裁定"],
    ["2026-12/passes", "December 2026 · all passes", "2026年12月の全通過"],
  ];
  add(clear($("downloads")), text("h2", bi("Tables", "検証データ")),
    el("ul", {}, downloads.map(([key, en, ja]) => el("li", {}, link(root + key + ".csv", bi(en, ja) + " · CSV")))),
    link("https://github.com/geoign/submarine-volcano-activity/blob/main/docs/DATA.md", bi("Data dictionary", "データ項目の説明")));
}

const terms = {
  candidate: ["Candidate", "候補"], negative: ["Negative", "陰性"], deferred: ["Deferred", "保留"],
  extended_only: ["Extended only", "拡張のみ"], weak: ["Tentative", "弱い所見"],
  pilot: ["Pilot", "試行"], audit: ["Original", "旧試験"], recheck: ["Recheck", "再判読"], focused: ["Focused", "重点調査"],
  discoloured_water: ["Discoloured water", "変色水"], plume: ["Plume", "噴煙"], thermal: ["Thermal", "熱異常"],
  floating_matter: ["Floating matter", "漂流物"], airborne_band: ["Airborne band", "大気中の帯"], new_land: ["New land", "新陸地"],
  volcanic_possible: ["Possibly volcanic", "火山性の可能性"], volcanic_likely: ["Likely volcanic", "火山性の可能性が高い"],
  non_volcanic: ["Non-volcanic", "非火山性"], unusable: ["Unusable", "判読不能"], adjusted: ["Adjusted", "表示調整後"],
  strong: ["Clear", "明瞭"], possible: ["Possible", "候補"], none: ["None", "なし"],
  negative_correction: ["Corrected for date", "対象日を補正"], other_day: ["Note refers to another date", "別日の記述"],
  wave_only: ["Ring waves only", "波紋のみ"], airborne: ["Airborne band", "大気中の帯"],
};
const term = (s) => terms[s] ? bi(...terms[s]) : s;
const events = (s) => s.split(" ").map(term).join(" · ");
function reference(row) {
  return [term(row.reference), events(row.phenomena), terms[row.scope] ? term(row.scope) : "",
    terms[row.reason] ? term(row.reason) : ""].filter(Boolean).join(" · ") || "—";
}
function answer(row, readings, focus) {
  if (row.study === "focused") {
    const f = focus.find((x) => x.id === row.id);
    if (!f) return "—";
    const detail = [bi("Water (visible / enhanced)", "変色（可視／強調）") + " " + term(f.codex_visible) + " / " + term(f.codex_enhanced),
      bi("Rings", "波紋") + " " + term(f.codex_waves)];
    if (f.neon_water) detail.push("Neon · " + bi("Water", "変色") + " " + term(f.neon_water));
    if (f.neon_waves) detail.push("Neon · " + bi("Rings", "波紋") + " " + term(f.neon_waves));
    return "Codex · " + detail.join(" · ");
  }
  const results = readings.filter((x) => x.id === row.id);
  return el("details", {}, el("summary", { text: bi("Model readings", "モデル別判読") }),
    results.map((x) => text("p", [x.model, x.variant === "adjusted" ? term(x.variant) : "", term(x.verdict), events(x.phenomena)].filter(Boolean).join(" · "), "notice")));
}

// observations the observer attributed to shallows on 2 January 2027
const shallows = {
  "senkaku-islands":{
    october:["Observer decision · Shallows at Tobise, 30 October","観測者裁定 · 飛瀬の浅瀬（10月30日）"],
    august:["Observer decision · Shallows at Tobise, 3 August","観測者裁定 · 飛瀬の浅瀬（8月3日）"]
  },
  "ata-caldera":{december:["Observer decision · Coastal shallows, 1 and 21 December","観測者裁定 · 沿岸の浅瀬（12月1・21日）"]}
};
function area(id, rows, readings, focus, meta, survey, nov, oct, sep, aug, jul, jun, mayData, apr, mar, feb, jan) {
  const section = clear($("validation"));
  section.hidden = false;
  add(section, text("h2", title()));
  for (const [s,page,month,date] of [
    [survey,december,"december",bi("1–29 December 2026","2026年12月1～29日")],
    [nov,november,"november",bi("November 2026","2026年11月")],
    [oct,october,"october",bi("October 2026","2026年10月")],
    [sep,september,"september",bi("September 2026","2026年9月")],
    [aug,august,"august",bi("August 2026","2026年8月")],
    [jul,july,"july",bi("July 2026","2026年7月")],
    [jun,june,"june",bi("June 2026","2026年6月")],
    [mayData,may,"may",bi("May 2026","2026年5月")],
    [apr,april,"april",bi("April 2026","2026年4月")],
    [mar,march,"march",bi("March 2026","2026年3月")],
    [feb,february,"february",bi("February 2026","2026年2月")],
    [jan,january,"january",bi("January 2026","2026年1月")]
  ]) {
    if (!s) continue;
    const href = page+"?area="+encodeURIComponent(id)+"#records";
    const info = Number(s.passes) ? bi(s.passes+" passes · "+s.visible+" with visibility A/B · "+s.reviewed+" reviewed",
      s.passes+"通過 · 視認A・B "+s.visible+"件 · 判読"+s.reviewed+"件") :
      bi("No matching product in this catalogue.", "この目録に該当する製品はありません。");
    add(section,el("div",{class:"card",id:"survey-"+month},
      el("h3",{},link(href,date+" · Tier "+s.tier)),
      text("p",info,"summary"),
      Number(s.pelorus)>0 && text("p",bi("Observer decision · Discoloured water and pumice from Pelorus Reef","観測者裁定 · ペロラス礁の噴火に伴う変色水と軽石ラフト"),"summary"),
      Number(s.pumice)>0 && text("p",bi("Observer decision · Pumice from the eruption of Titan Ridge","観測者裁定 · タイタン海嶺の噴火で出た軽石"),"summary"),
      Number(s.haze)>0 && text("p",bi("Observer decision · Sunlit haze, excluded","観測者裁定 · 光を受けたもや。変色水から除外"),"summary"),
      month==="september" && Number(s.floating)>0 && link(september+"#fid-676_20260906_L9_001",bi("6 September · likely Sargassum","9月6日 · 浮遊物候補（ホンダワラ類が有力）")),
      month==="august" && Number(s.floating)>0 && link(august+"#fid-676_20260805_L9_001",bi("5 August · likely Sargassum","8月5日 · 浮遊物候補（ホンダワラ類が有力）")),
      month==="february" && Number(s.floating)>0 && text("p",bi("Green filaments · probably floating plankton or algae","緑の筋 · 浮遊するプランクトンか藻類とみられます"),"summary"),
      shallows[id]?.[month] && text("p",bi(...shallows[id][month]),"summary"),
      Number(s.runoff)>0 && text("p",bi("Observer decision · Turbid water from mainland river runoff","観測者裁定 · 本土からの河川流出に伴う濁り"),"summary"),
      (Number(s.water_unknown)>0 || (month==="december" && Number(s.observer)>0 && !shallows[id])) && text("p",bi("Observer decision · Discoloured water of uncertain origin","観測者裁定 · 変色水、火山性不明"),"summary"),
      Number(s.water_candidates)>0 && text("p",bi("Tentative water observations · ","変色水候補 · ")+s.water_candidates,"summary"),
      link(href,bi("View survey record","調査記録を見る"))));
  }
  if (id === "fid-649") section.append(historyBlock());
  if (Object.hasOwn(four, id)) section.append(reviewCard(id));
  if (!rows.length) return;
  if (id === "kita-ioto") section.append(text("p", bi(
    "At Funka Asane the note for 4 April 2016 describes rings. Discoloured water was tentatively reported on 15 May 2016 and 1 May 2023. On both dates, Opus and Neon pointed to the centre of the zone and Codex to the coast. The original note does not locate the feature.",
    "噴火浅根の2016年4月4日の記録は同心円状の波紋です。変色水の候補は2016年5月15日と2023年5月1日です。両日ともOpusとNeonは区域中央、Codexは島の海岸を指摘しました。原記録から位置は確定できません。"), "summary"));
  if (id === "yokoatejima") section.append(text("p", bi(
    "The observation of discoloured water off the south coast of Yokoate-jima refers to 11 July 2018. The original test used 23 July. On rechecking 11 July all three models identified possible discoloured water.",
    "横当島南岸の変色水の記録は2018年7月11日です。元の判読対象は7月23日でした。7月11日の再判読では3モデルとも変色水の候補を指摘しました。"), "summary"));
  if (id === "tofua") section.append(text("p", bi(
    "The review on 12 November 2026 mentions a possible plume and explicitly rules out discoloured water. A thermal interpretation alone did not count as a match.",
    "2026年11月12日の所見は噴煙の可能性で、変色水は否定されています。熱異常だけを挙げた回答は一致に含めていません。"), "summary"));
  const groups = new Map();
  for (const row of rows.slice().sort((a, b) => b.time.localeCompare(a.time))) {
    if (!groups.has(row.pass_id)) groups.set(row.pass_id, []);
    groups.get(row.pass_id).push(row);
  }
  const lines = Array.from(groups.values(), (tests) => {
    const p = tests[0];
    const date = p.time.replace("T", " ");
    const details = tests.map((x) => el("div", {},
      el("b", { text: x.id + " · " + term(x.study) }), x.parent ? " (" + x.parent + ")" : "",
      text("div", reference(x)), answer(x, readings, focus)));
    return [el("span", { class: "nowrap" }, p.img === "1" ? link(quicklookURL(meta.image_base, p), date) : date),
      p.sat + " · " + p.level, el("div", {}, details)];
  });
  add(section, text("p", bi(
    "The table groups tests by pass. Dates link to the archive quicklook. Reference labels apply to the test image only. AI readings are separate from the original human reviews and episode classes.",
    "同じ通過の試験をまとめました。日時から保存画像を開けます。採点基準は判読対象の画像に限ります。AIの回答と観測者の原判定・事例分類は別に記録しています。"), "notice"),
    table([bi("Acquisition", "撮影日時") + " UTC", bi("Sensor", "衛星"), bi("Test and reference", "試験と採点基準")], lines),
    el("p", {}, link("validation.html", bi("All areas, methods and CSV files", "区域一覧・比較方法・CSV"))));
}

async function start() {
  if ($("validation-page")) {
    renderChrome("validation");
    const [rows, scores, index] = await Promise.all([csv("observations"), csv("scores"), loadJSON(DB + "index.json")]);
    const names = await aliases().catch(() => new Map());
    const draw = () => overview(rows, scores, index.areas, names);
    draw();
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    onLang(draw);
  } else {
    const id = new URLSearchParams(location.search).get("id");
    const rows = (await csv("observations")).filter((x) => x.area_id === id);
    const [survey, nov, oct, sep, aug, jul, jun, mayData, apr, mar, feb, jan] = await Promise.all(["2026-12","2026-11","2026-10","2026-09","2026-08","2026-07","2026-06","2026-05","2026-04","2026-03","2026-02","2026-01"].map(async month =>
      (await csv(month+"/areas").catch(() => [])).find(r => r.area_id === id)));
    if (!survey && !nov && !oct && !sep && !aug && !jul && !jun && !mayData && !apr && !mar && !feb && !jan && !rows.length && !Object.hasOwn(four, id)) return;
    const [readings, focus, meta] = rows.length ? await Promise.all([csv("readings"), csv("focused"), loadJSON(DB + "meta.json")]) : [];
    const draw = () => area(id, rows, readings, focus, meta, survey, nov, oct, sep, aug, jul, jun, mayData, apr, mar, feb, jan);
    draw();
    onLang(draw);
    if (location.hash === "#validation") {
      const scroll = () => $("validation").scrollIntoView();
      if (document.readyState === "complete") scroll();
      else window.addEventListener("load", scroll, { once: true });
    }
  }
}
start().catch((error) => {
  if ($("validation-page")) showError($("scores"), error);
  else console.warn("Supplement unavailable", error);
});

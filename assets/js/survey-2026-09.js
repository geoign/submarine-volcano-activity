import { bi, el, clear, add } from "./common.js?v=20";
import { $, a, p, links, mountSurvey } from "./survey-records.js?v=4";

const labels = {
  mats:["Possible floating material","浮遊物候補"], coast:["Pale coastal water","沿岸の淡色域"],
  shoal:["Shallows or surf","浅瀬・砕波等"], negative:["No clear anomaly","明瞭な異常なし"],
  blocked:["Unreadable","判読困難"]
};
const fid="fid-676_20260906_L9_001", garove="garove-island_20260919_S2B_16";
const files = [
  ["candidates","67 observations","67件の判読"],["passes","6,194 passes","6,194通過の台帳"],
  ["areas","626 areas","626区域の集計"],["days","30 days","30日分の日別集計"],
  ["images","Images and checksums","画像と照合用ハッシュ"],["diagnostics","Repeat measurements","検出値と再計算値"],
  ["samples","Streak reflectance","筋の反射率"],["sensitivity","Pixel counts by threshold","閾値と画素数"]
];
const profile=(vn,label)=>a("https://volcano.si.edu/volcano.cfm?vn="+vn,label);
function context(){
  return el("div",{class:"decision"},
    el("strong",{},bi("Regional evidence · checked 31 December 2026","周辺の記録との照合 · 2026年12月31日")),
    p("The Smithsonian GVP list through 15 November shows no confirmed 2026 eruption in the Lesser Antilles. The August earthquake swarm at Kick ’em Jenny reported by GVP was in 2025.",
      "スミソニアンGVPの11月15日までの一覧では、小アンティル諸島に2026年の確認噴火はありません。Kick ’em Jennyで8月末に群発地震が起きたとする週報は2025年のものです。"),
    links(a("https://volcano.si.edu/faq/Eruption_Data_by_Year.cfm?checkyear=2026",bi("2026 eruptions","2026年の噴火一覧")),
      profile(360140,"Qualibou"),profile(360150,"Soufrière St. Vincent"),profile(360120,"Pelée"),profile(360160,"Kick ’em Jenny")),
    p("The University of South Florida documented floating Sargassum in the eastern Caribbean in August and September. Regional reports do not identify these particular streaks or rule out a small submarine event.",
      "南フロリダ大学は8月と9月に東カリブ海で浮遊ホンダワラ類を記録しています。広域資料だけではこの筋の材質を特定できず、小規模な海底噴火も完全には除外できません。"),
    links(a("https://news.caricoos.org/2026/09/02/outlook-of-sargassum-blooms-august-31-2026/",bi("August · USF","USF 8月報")),
      a("https://news.caricoos.org/2026/10/02/outlook-of-2026-sargassum-blooms-september-30-2026/",bi("September · USF","USF 9月報"))));
}
function overview(rows,root) {
  const title=bi("September 2026 · Satellite survey","2026年9月の衛星画像調査");
  document.title=title+" · Submarine Volcano Activity Database";
  const card=(en,ja,descEn,descJa,urls)=>el("div",{class:"card"},el("strong",{},bi(en,ja)),p(descEn,descJa,"summary"),links(...urls));
  add(clear($("intro")),
    a("validation.html#history",bi("← Image review and validation","← 衛星画像の再判読と検証")),
    el("h1",{},title),
    p("1–30 September UTC · Tier 3 and 4 · Landsat 8/9 and Sentinel-2 · Snapshot of 31 December",
      "9月1～30日 UTC　｜　Tier 3・4　｜　Landsat 8・9、Sentinel-2　｜　12月31日集計","notice"),
    p("The 67 candidates showed no clear evidence of volcanic discoloration or pumice. A recheck found possible floating material between Saint Lucia and Saint Vincent. Seven views remained unreadable.",
      "一次候補67件を確認しました。セントルシア島とセントビンセント島の間で浮遊物らしい筋が見つかりましたが、火山性の変色水や軽石と判断できる証拠は得られませんでした。7件は判読困難です。","lead"),
    el("div",{class:"survey-grid"},
      card("6 September · fid-676","9月6日 · fid-676","The streaks resemble a pumice raft. The observer considers floating Sargassum more likely than volcanic material.",
        "浮遊物の筋は軽石ラフトに似ています。観測者は火山性の浮遊物よりもホンダワラ類の可能性が高いとみています。",[a("#"+fid,bi("Streaks and eruption records","拡大図と噴火記録"))]),
      card("19 September · Garove Island","9月19日 · ガロベ島","Two shortwave infrared pixels lie on land. The water colour flags are at least 2.17 km away.",
        "短波赤外の2画素はともに陸側です。再計算した海色候補とは最短でも約2.17 km離れています。",[a("#"+garove,bi("Compare locations","位置を比較"))]),
      card("41 Landsat rechecks","Landsat全41件を再確認","All 30 initial negatives were rechecked. One previous reading changed to possible floating material.",
        "初回陰性30件を含む全件を再確認しました。既読の1件を浮遊物候補に変更しました。",[a("?sat=neg#records",bi("Initial negatives","初回陰性")),a("?result=blocked#records",bi("Unreadable","判読困難"))])),
    links(a("survey-2026-08.html",bi("← August survey","← 8月の調査")),a("#records",bi("Search observations","観測を検索")),a("#files",bi("Download data","CSVの取得")),a("survey-2026-10.html",bi("October survey →","10月の調査 →"))),
    el("details",{class:"method"},el("summary",{},bi("Coverage and methods","調査範囲と判読方法")),
      p("There were 6,194 passes in 544 of 626 areas. 521 areas had at least one A/B view, 23 had only poor or excluded views and 82 lacked a matching product.",
        "対象626区域のうち544区域に計6,194通過がありました。521区域で視認A・Bの通過があり、23区域は視認不足か品質除外のみ、82区域は該当製品がありません。"),
      p("6,190 passes matched the ledger. Fixed thresholds on four more Landsat passes gave two L0 and two L1. The 965 unmatched ledger rows were all below L2 and are excluded.",
        "台帳と一致した6,190通過に加え、Landsatの4通過を固定閾値で判定しました。L0とL1が各2件です。台帳のみにある965件はすべてL2未満で集計外です。"),
      p("Codex reviewed only the 51 L2 and 16 L3 candidates across 47 areas. There were 32 earlier readings and 35 additions. Gemini 4 Neon High provided second opinions on four observations. Counts refer to area passes, not distinct events.",
        "47区域のL2の51件とL3の16件だけが判読対象です。既読32件、追加35件。4件はGemini 4 Neon Highにも照会しました。件数は区域別の通過数で、同じ現象が複数回写ることがあります。")));
  add(clear($("files")),el("h2",{},bi("Download data","データの取得")),
    el("div",{class:"download"},files.map(([key,en,ja])=>a(root+key+".csv",bi(en,ja)+" · CSV"))),
    p("Modified Landsat data courtesy of the U.S. Geological Survey. Contains modified Copernicus Sentinel data (2026). Images via Google Earth Engine.",
      "Landsatは米国地質調査所提供。Contains modified Copernicus Sentinel data (2026). Google Earth Engine経由。","notice"));
}
function extra(r,root){
  if(r.pass_id===fid)return el("div",{},
    el("div",{class:"decision"},el("strong",{},bi("Observer assessment","観測者の見解")),p(r.observer_note_en,r.observer_note_ja)),
    p("The longest streak lies outside the boundary. The shorter one inside is about 0.87 km north of the northern group seen on 5 August. The images do not establish continuity.",
      "長い筋は区域外にあります。区域内の短い筋は8月5日の北側の画素群から約0.87 km北にあります。両日とも同じ浮遊物が写ったかどうかは分かりません。"),
    p("Previously read as negative. The white-water flag covered 1.031 km² and the floating material flag was zero. The recheck found a separate short streak near 13.5569° N, 60.9450° W. Its composition is unresolved.",
      "前回は陰性。一次検出は白色の海色候補1.031 km²で、浮遊物の検出値は0 km²でした。再確認で別の短い筋を北緯13.5569度、西経60.9450度付近に認めました。物質は未確定です。"),
    links(a("survey-2026-08.html#fid-676_20260805_L9_001",bi("5 August · compare dates","8月5日との比較")),a(root+"samples.csv",bi("Reflectance","反射率")),a(root+"sensitivity.csv",bi("Pixel counts","画素数"))),context());
  if(r.pass_id===garove)return p("The infrared signal is on land, separate from the weak colour contrast in the bay. The cloud contribution remains uncertain.",
    "短波赤外点は陸上にあり、湾内の弱い色調差とは離れています。薄雲の影響は切り分けられません。");
  return null;
}
function legendFor(k){
  if(k==="segments")return bi("Yellow boundary, pink inside, cyan outside. The chart uses median top-of-atmosphere reflectance before quality filtering.",
    "黄線が監視区域の境界、ピンクは内側、水色は外側。グラフは品質除外前の大気上端反射率の中央値です。");
  if(k==="ql")return bi("Original screening image from the ledger.","一次検出時の公開台帳の図です。");
  return "";
}
mountSurvey({month:"2026-09",revision:"?v=2",labels,overview,extra,legendFor,initialView:r=>r.pass_id===fid?"segments":r.pass_id===garove?"diagnosis":"A"});

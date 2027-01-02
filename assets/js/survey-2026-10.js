import { bi, el, clear, add } from "./common.js?v=20";
import { $, a, p, links, mountSurvey } from "./survey-records.js?v=5";

const labels = {
  runoff:["River runoff","河川流出による濁り"],
  coast:["Pale coastal water","沿岸の淡色域"], shoal:["Shallows or surf","浅瀬・砕波等"],
  negative:["No clear anomaly","明瞭な異常なし"], blocked:["Unreadable","判読困難"]
};
const island="moutohora-island_20261016_S2B_129", senkaku="senkaku-islands_20261030_L9_116";
const garove="garove-island_20261006_S2A_16", kawio="north-kawio_20261026_L8_112";
const files = [
  ["candidates","57 observations and decisions","57件の判読と裁定"],["passes","6,581 passes","6,581通過の台帳"],
  ["areas","626 areas","626区域の集計"],["days","31 days","31日分の日別集計"],
  ["images","Images and checksums","画像と照合用ハッシュ"],["samples","Reflectance samples","反射率の測定値"],
  ["diagnostics","Repeat measurements","検出値と再計算値"]
];
function overview(rows,root) {
  const title=bi("October 2026 · Satellite survey","2026年10月の衛星画像調査");
  document.title=title+" · Submarine Volcano Activity Database";
  const card=(en,ja,descEn,descJa,urls)=>el("div",{class:"card"},
    el("strong",{},bi(en,ja)),p(descEn,descJa,"summary"),links(...urls));
  add(clear($("intro")),
    a("validation.html#history",bi("← Image review and validation","← 衛星画像の再判読と検証")),
    el("h1",{},title),
    p("1–31 October UTC · Tier 3 and 4 · Landsat 8/9 and Sentinel-2 · Snapshot of 31 December",
      "10月1～31日 UTC　｜　Tier 3・4　｜　Landsat 8・9、Sentinel-2　｜　12月31日集計","notice"),
    p("The observer traced the blue-green water around Moutohora Island to river runoff from the mainland. The October review found no new clear evidence of a volcanic plume or pumice raft.",
      "観測者はMoutohora島周辺の青緑色の水を、本土からの河川流出に伴う濁りと判定しました。火山性を強く示す変色水や軽石ラフトは新たに見つかりませんでした。","lead"),
    el("div",{class:"survey-grid"},
      card("16 October · Moutohora Island","10月16日 · Moutohora島","The 36 km view shows the mainland coast south of the island. Compare the coastal water with the curved edge east of the island.",
        "幅36 kmの広域図で、南の本土沿岸から島の東端を回る水塊の縁をたどれます。",
        [a("#"+island,bi("View the coast","広域図と裁定"))]),
      card("30 October · Senkaku Islands","10月30日 · 尖閣諸島","The small blue patch east of the large western island coincides with Tobise, a charted rock 2 m high. The observer attributes it to shallows.",
        "西側の大きな島の東にある小さな水色の斑は、地図にある標高2 mの岩礁、飛瀬と重なります。観測者は浅瀬と判定しました。",
        [a("#"+senkaku,bi("View the patch","画像と裁定"))]),
      card("36 Landsat rechecks","Landsat全36件を再確認","Rechecks included 27 initial negatives. Across both satellite systems, four of the 57 candidates remained unreadable.",
        "初回陰性27件を含めて再確認しました。両衛星を合わせた一次候補57件のうち、4件は判読困難です。",
        [a("?sat=neg#records",bi("Initially negative","初回陰性")),a("?result=blocked#records",bi("Unreadable","判読困難"))])),
    links(a("#records",bi("Search observations","観測を検索")),a("#files",bi("Download data","CSVの取得")),
      a("survey-2026-11.html",bi("November survey →","11月の調査 →"))),
    el("details",{class:"method"},el("summary",{},bi("Coverage and interpretation","調査範囲と判読方法")),
      p("Of 626 areas, 523 had at least one A or B view. 21 had only poor or excluded views and 82 had no matching daytime product. The catalogue contains 6,581 passes and 57 candidates in 46 areas.",
        "対象626区域のうち523区域で視認区分A・Bの通過がありました。21区域は視認不足か品質除外のみ、82区域は該当製品なしです。延べ6,581通過のうち46区域の57件が一次候補でした。"),
      p("6,578 passes matched the monitoring ledger. Fixed thresholds flagged none of the three additional Landsat passes. The totals exclude 1,204 ledger-only records below L2.",
        "6,578通過は既存台帳と一致しました。残りのLandsat 3通過に固定閾値を適用し、追加候補はありませんでした。台帳のみにあるL2未満の1,204件は集計外です。"),
      p("Codex reviewed only the 43 L2 and 14 L3 candidates. There were 36 previous readings and 21 additional reviews. All Landsat candidates received three readings and a comparison before and after correction. Gemini 4 Neon provided second opinions for Moutohora, Garove and North Kawio.",
        "CodexはL2の43件とL3の14件だけを判読しました。既読36件、追加判読21件です。Landsatは3回の判読に加え補正前後を比較しました。Moutohora島、Garove島、North KawioではGemini 4 Neonの所見も照合しました。"),
      links(a("#"+garove,bi("Garove · infrared flags","Garove島の赤外候補")),a("#"+kawio,bi("North Kawio · area estimates","North Kawioの面積比較")))));
  add(clear($("files")),el("h2",{},bi("Download data","データの取得")),
    el("div",{class:"download"},files.map(([key,en,ja])=>a(root+key+".csv",bi(en,ja)+" · CSV"))),
    p("Modified Landsat data courtesy of the U.S. Geological Survey. Contains modified Copernicus Sentinel data (2026). Images via Google Earth Engine.",
      "Landsatは米国地質調査所提供。Contains modified Copernicus Sentinel data (2026). Google Earth Engine経由。","notice"));
}
function decision(r){
  return el("div",{class:"decision"},el("strong",{},bi("Observer decision","観測者裁定")),
    r.final==="runoff" ? p("The wider image shows turbid water from mainland river runoff. The observer excluded a volcanic origin.",
      "広域画像から、本土からの河川流出に伴う濁りと判定しました。火山性の変色水から除外します。") :
    p(r.observer_note_en,r.observer_note_ja),
    el("small",{},r.observer_jst+" JST"));
}
function extra(r,root){
  if(r.pass_id===senkaku)return links(a("survey-2026-07.html#senkaku-islands_20260720_S2B_3",bi("Four dates compared","4日分の比較")),
    a("https://maps.gsi.go.jp/#16/25.735589/123.506274/",bi("GSI map · Tobise","地理院地図 · 飛瀬")));
  if(r.pass_id===island)return el("div",{},
    p("Median green reflectance before correction rises from 0.0618 offshore to 0.0749 east of the island. Each sample covers 340 × 340 m.",
      "補正前の緑の反射率の中央値は沖合で0.0618、島の東で0.0749です。各地点で340 m四方を比較しました。"),
    links(a(root+"samples.csv",bi("Measurements","測定値"))));
  if(r.pass_id===garove || r.pass_id===kawio)return el("div",{},r.pass_id===garove ?
    p("The water-colour flag covered 0.254 km² in the ledger and 0.0296 km² in the repeat calculation. Shortwave infrared brightness alone gives no temperature.",
      "変色水候補の面積は台帳で0.254 km²、再計算で0.0296 km²でした。短波赤外の明るさだけでは温度は分かりません。"):
    p("The repeat estimate for floating material was 0.0765 km². The ledger value is retained.",
      "浮遊物候補の再計算値は0.0765 km²です。台帳には元の値を残しています。"),
    links(a(root+"diagnostics.csv",bi("Compare measurements","検出値と再計算値"))));
  return null;
}
function legendFor(k){
  if(k==="ql")return bi("Original screening image from the monitoring ledger.","一次検出時の公開台帳の画像です。");
  return "";
}
mountSurvey({month:"2026-10",revision:"?v=2",labels,overview,decision,extra,legendFor,
  initialView:r=>r.pass_id===island?"wide":r.pass_id===senkaku?"D":"A"});

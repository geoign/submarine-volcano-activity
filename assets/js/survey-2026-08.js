import { bi, el, clear, add } from "./common.js?v=20";
import { $, a, p, links, mountSurvey } from "./survey-records.js?v=5";

const labels = {
  mats:["Possible floating material","浮遊物候補"],
  coast:["Coastal water","沿岸の海色"], shoal:["Shallows or surf","浅瀬・砕波等"],
  negative:["No clear anomaly","明瞭な異常なし"], blocked:["Unreadable","判読困難"]
};
const fid="fid-676_20260805_L9_001", sen="senkaku-islands_20260803_L8_116", hsiao="hsiaolanyu_20260802_L9_117";
const sept="survey-2026-09.html#fid-676_20260906_L9_001";
const files = [
  ["candidates","66 readings","66件の判読"],["passes","6,366 passes","6,366通過の台帳"],
  ["areas","626 areas","626区域の集計"],["days","31 days","31日分の日別集計"],
  ["images","Images and checksums","画像と照合用ハッシュ"],["samples","fid-676 · reflectance","fid-676の反射率"],
  ["sensitivity","fid-676 · pixel counts","fid-676の閾値と画素数"],["peaks","Senkaku · peak locations","尖閣諸島の反射率差の極大位置"]
];

function overview(rows,root) {
  const title=bi("August 2026 · Satellite survey","2026年8月の衛星画像調査");
  document.title=title+" · Submarine Volcano Activity Database";
  const card=(en,ja,descEn,descJa,...urls)=>el("div",{class:"card"},el("strong",{},bi(en,ja)),p(descEn,descJa,"summary"),links(...urls));
  add(clear($("intro")),
    a("validation.html#history",bi("← Image review and validation","← 衛星画像の再判読と検証")),
    el("h1",{},title),
    p("1–31 August UTC · Tier 3 and 4 · Landsat 8/9 and Sentinel-2 · 2 January 2027",
      "8月1～31日 UTC　｜　Tier 3・4　｜　Landsat 8・9、Sentinel-2　｜　2027年1月2日集計","notice"),
    p("Of 6,366 passes, 66 met the review criteria. None showed clear evidence of volcanic discoloration or pumice. Clouds or poor image quality prevented assessment of seven.",
      "6,366通過のうち、一次検出で候補となった66件を判読しました。火山性の変色水や軽石と判断できる証拠は得られませんでした。7件は雲や画質の影響で判読困難でした。","lead"),
    el("div",{class:"survey-grid"},
      card("5 August · fid-676","8月5日 · fid-676",
        "Between Saint Lucia and Saint Vincent, the streaks resemble a pumice raft. The observer considers floating Sargassum more likely.",
        "セントルシア島とセントビンセント島の間に、軽石ラフトに似た筋が写っています。観測者はホンダワラ類の可能性が高いとみています。",
        a("#"+fid,bi("Compare August and September","8月と9月を比較"))),
      card("3 August · Senkaku Islands","8月3日 · 尖閣諸島",
        "The pale patch coincides with Tobise, a charted rock 2 m high. It is in the same place in July and October. The observer attributes it to shallows.",
        "淡い水色の斑点は、地図にある標高2 mの岩礁、飛瀬と重なります。7月と10月にも同じ位置に写っており、観測者は浅瀬と判定しました。",
        a("#"+sen,bi("View the patch","画像と裁定"))),
      card("28 Landsat rechecks","Landsat全28件を再確認",
        "All 12 initial negatives remained negative. At Hsiaolanyu, the view before correction revealed green water beside the island.",
        "初回陰性の12件は再確認でも明瞭な異常がありませんでした。小蘭嶼では補正前の画像で島の近くに緑色の海面が見えました。",
        a("#"+hsiao,bi("Hsiaolanyu","小蘭嶼")),a("?sat=neg#records",bi("Initial negatives","初回陰性")))),
    links(a("survey-2026-07.html",bi("← July survey","← 7月の調査")),a("#records",bi("Search observations","観測を検索")),a("?result=blocked#records",bi("Unreadable","判読困難")),
      a("#files",bi("Download data","CSVの取得")),a("survey-2026-09.html",bi("September survey →","9月の調査 →"))),
    el("details",{class:"method"},el("summary",{},bi("Coverage and methods","調査範囲と判読方法")),
      p("Of 626 areas, 506 had an A/B view, 38 had only poor or excluded views and 82 had no matching product. A single scene may cover several areas. Each pass is counted once per area.",
        "対象626区域のうち506区域で視認A・Bの通過がありました。38区域は視認不足か品質除外のみで、82区域は該当する画像がありません。同じ画像が複数の区域にまたがる場合は、区域ごとに1通過と数えます。"),
      p("6,362 passes matched the ledger. Fixed thresholds gave two L0 and two L1 for four additional Landsat passes. The 904 ledger-only rows were all below L2 and are excluded.",
        "台帳と一致した6,362通過に加え、Landsatの4通過を固定閾値で判定しました。L0とL1が各2件でした。台帳のみにある904件はすべてL2未満で、集計から除きました。"),
      p("Codex reviewed 52 L2 and 14 L3 passes across 40 areas. The initial flags were water colour (59), floating material (6) and an atmospheric signal (1). The six floating material flags yielded no convincing streak. The fid-676 streaks came from a water colour candidate.",
        "Codexが判読したのは40区域のL2の52件とL3の14件です。内訳は海色59件、浮遊物6件、大気1件でした。浮遊物の6件には明瞭な集積帯が見つかりませんでした。fid-676の筋は海色の候補を調べたときに見つかりました。"),
      p("The final readings were coastal water (27), shallows or surf (11), no clear anomaly (20), unreadable (7) and possible floating material (1).",
        "判読結果は沿岸の海色27件、浅瀬・砕波など11件、明瞭な異常なし20件、判読困難7件、浮遊物候補1件でした。")));
  add(clear($("files")),el("h2",{},bi("Download data","データの取得")),
    el("div",{class:"download"},files.map(([key,en,ja])=>a(root+key+".csv",bi(en,ja)+" · CSV"))),
    p("Modified Landsat data courtesy of the U.S. Geological Survey. Contains modified Copernicus Sentinel data (2026). Images via Google Earth Engine.",
      "Landsatは米国地質調査所提供。Contains modified Copernicus Sentinel data (2026). Google Earth Engine経由。","notice"));
}

function decision(r){
  return el("div",{class:"decision"},el("strong",{},bi("Observer decision · ","観測者裁定 · ")+bi(...labels[r.final])),
    p(r.observer_note_en,r.observer_note_ja),el("small",{},r.observer_jst+" JST"));
}
function extra(r,root){
  if(r.pass_id===fid)return el("div",{},
    el("div",{class:"decision"},el("strong",{},bi("Observer assessment","観測者の見解")),p(r.observer_note_en,r.observer_note_ja)),
    p("The water colour flag covered 0.816 km². The floating material flag was zero. The northern group of four pixels lies about 0.87 km south of the September group.",
      "一次検出では海色候補が0.816 km²、浮遊物候補が0 km²でした。北側の4画素の中心は、9月6日の画素群の中心から約0.87 km南にあります。"),
    p("The University of South Florida reported Sargassum around the Lesser Antilles in August. The regional report cannot identify individual streaks.",
      "南フロリダ大学は8月に小アンティル諸島周辺でホンダワラ類の分布を報告しています。広域の報告から個々の筋の材質は分かりません。"),
    links(a(sept,bi("6 September · fid-676","9月6日の同区域")),
      a("https://news.caricoos.org/2026/09/02/outlook-of-sargassum-blooms-august-31-2026/",bi("USF · August report","南フロリダ大学の8月報")),
      a(root+"samples.csv",bi("Pixel reflectance","画素の反射率"))));
  if(r.pass_id===sen)return links(a("survey-2026-07.html#senkaku-islands_20260720_S2B_3",bi("Four dates compared","4日分の比較")),a("#senkaku-islands_20260824_S2C_3",bi("24 August · cloud cover","8月24日の雲")),
    a("survey-2026-10.html#senkaku-islands_20261030_L9_116",bi("30 October · same location","10月30日の同地点")),a(root+"peaks.csv",bi("Peak locations","極大位置")));
  if(r.pass_id===hsiao)return p("Strong stripes obscure the corrected image. The two reference images show the coast on 1 and 21 October.",
    "補正後の画像には強い縞があり、当初は判読できませんでした。別月の画像1・2は順に10月1日と21日の海岸です。");
  return null;
}
function legendFor(k,url){
  if(k==="comparison")return bi("Landsat · two dates at the same scale. Open the figure for the 30 m detail.",
    "同じ縮尺で2日分のLandsat画像を比較しています。図を開くと30 m格子の詳細を確認できます。");
  if(k==="masks")return bi("Six Sentinel-2 passes. Dotted lines show area boundaries. Solid lines show reconstructed screening masks, which can differ from the original flags.",
    "Sentinel-2の6通過。点線は区域境界、実線は再計算した検出範囲です。一次検出時とは範囲が異なる場合があります。");
  if(k.startsWith("reference")){
    const date=url.match(/_(\d{4})(\d{2})(\d{2})_(\w+?)_/);
    if(date)return bi("Comparison scene","別月の比較画像")+" · "+date.slice(1,4).join("-")+" UTC · "+date[4];
  }
  return "";
}
mountSurvey({month:"2026-08",revision:"?v=2",labels,overview,decision,extra,legendFor,initialView:r=>
  [fid,sen].includes(r.pass_id)?"comparison":r.pass_id===hsiao?"D":"A"});

import { bi, el, clear, add } from "./common.js?v=20";
import { $, a, p, links, mountSurvey } from "./survey-records.js?v=5";

const labels = {
  coast:["Coastal water","沿岸の海色"], shoal:["Shallows or surf","浅瀬・砕波等"],
  negative:["No clear anomaly","明瞭な異常なし"], blocked:["Unreadable","判読困難"]
};
const sen=["senkaku-islands_20260720_S2B_3","senkaku-islands_20260715_S2C_3"];
const ata=["ata-caldera_20260714_L9_112","ata-caldera_20260711_S2A_60"];
const hsiao="hsiaolanyu_20260718_S2C_46";
const files = [
  ["candidates","60 readings","60件の判読"],["passes","6,108 passes","6,108通過の台帳"],
  ["areas","626 areas","626区域の集計"],["days","31 days","31日分の日別集計"],
  ["images","Images and checksums","画像と照合用ハッシュ"],["peaks","Senkaku · peak locations","尖閣諸島の反射率差の極大位置"]
];

function overview(rows,root) {
  const title=bi("July 2026 · Satellite survey","2026年7月の衛星画像調査");
  document.title=title+" · Submarine Volcano Activity Database";
  const card=(en,ja,descEn,descJa,...urls)=>el("div",{class:"card"},el("strong",{},bi(en,ja)),p(descEn,descJa,"summary"),links(...urls));
  add(clear($("intro")),
    a("validation.html#history",bi("← Image review and validation","← 衛星画像の再判読と検証")),
    el("h1",{},title),
    p("1–31 July UTC · Tier 3 and 4 · Landsat 8/9 and Sentinel-2 · 2 January 2027",
      "7月1～31日 UTC　｜　Tier 3・4　｜　Landsat 8・9、Sentinel-2　｜　2027年1月2日集計","notice"),
    p("Of 6,108 passes, 60 met the review criteria. None showed clear evidence of volcanic discoloration or pumice. Clouds prevented assessment of five.","6,108通過のうち、一次検出で候補となった60件を判読しました。火山性の変色水や軽石と判断できる証拠は得られませんでした。5件は雲のため判読困難でした。","lead"),
    el("div",{class:"survey-grid"},
      card("15 and 20 July · Senkaku Islands","7月15・20日 · 尖閣諸島",
        "The pale patch also seen on 3 August and 30 October coincides with Tobise, a charted rock 2 m high. This is consistent with water colour over the rock and surf.",
        "8月3日と10月30日にも写った淡い水色の斑点は、地図にある標高2 mの岩礁、飛瀬と重なります。岩礁の浅瀬の色と砕波とみられます。",
        a("#"+sen[0],bi("Compare the four dates","4日分の位置を比較"))),
      card("11 and 14 July · Ata Caldera","7月11・14日 · 阿多カルデラ",
        "Pale green water north of Ibusuki has the same outline on 2 October and 21 December. Its outer edge follows the 20 m depth contour, consistent with coastal shallows.",
        "指宿の北沖の淡い緑の海面は、10月2日と12月21日にも同じ輪郭で写っています。外縁が水深20 mの線に沿い、沿岸の浅瀬とみられます。",
        a("#"+ata[0],bi("Compare the four dates","4日分の範囲を比較"))),
      card("18 July · Hsiaolanyu","7月18日 · 小蘭嶼",
        "White points spread over about 2 km of sea east of the island. They had nearly vanished on 20 July and are consistent with whitecaps in a current.",
        "島の東の海面に、白い点が約2 kmの範囲に散らばっています。7月20日にはほとんど見えず、潮の流れで立った白波とみられます。",
        a("#"+hsiao,bi("Compare 18 and 20 July","7月18日と20日を比較")))),
    links(a("survey-2026-06.html",bi("← June survey","← 6月の調査")),a("#records",bi("Search observations","観測を検索")),a("?result=blocked#records",bi("Unreadable","判読困難")),
      a("#files",bi("Download data","CSVの取得")),a("survey-2026-08.html",bi("August survey →","8月の調査 →"))),
    el("details",{class:"method"},el("summary",{},bi("Coverage and methods","調査範囲と判読方法")),
      p("Of 626 areas, 507 had an A/B view, 31 had only poor or excluded views and 88 had no matching product. A single scene may cover several areas. Each pass is counted once per area.",
        "対象626区域のうち507区域で視認A・Bの通過がありました。31区域は視認不足か品質除外のみで、88区域は該当する画像がありません。同じ画像が複数の区域にまたがる場合は、区域ごとに1通過と数えます。"),
      p("6,103 passes matched the ledger. Fixed thresholds gave one L0 and four L1 for the other five passes. The 814 ledger-only rows were all below L2 and are excluded.",
        "台帳と一致した6,103通過に加え、残る5通過を固定閾値で判定しました。内訳はL0が1件、L1が4件です。台帳のみにある814件はすべてL2未満で、集計から除きました。"),
      p("Claude reviewed 43 L2 and 17 L3 passes across 42 areas. All 60 were flagged for water colour. One of them was also flagged for floating material and one for heat. Each pass was read in four views, including one before atmospheric correction, and compared with other dates. Gemini (Google) gave a second opinion on seven unclear passes in five areas.",
        "Claudeが判読したのは42区域のL2の43件とL3の17件です。60件すべてが海色の候補で、うち1件は浮遊物、1件は熱の候補も兼ねていました。大気補正前の画像を含む4種類の図を順に読み、ほかの日の画像と比べました。判断に迷った5区域7件は、GoogleのGeminiの意見も聞いて判定しました。"),
      p("The final readings were no clear anomaly (33), coastal water (11), shallows or surf (11) and unreadable (5).",
        "判読結果は明瞭な異常なし33件、沿岸の海色11件、浅瀬・砕波など11件、判読困難5件でした。")));
  add(clear($("files")),el("h2",{},bi("Download data","データの取得")),
    el("div",{class:"download"},files.map(([key,en,ja])=>a(root+key+".csv",bi(en,ja)+" · CSV"))),
    p("Modified Landsat data courtesy of the U.S. Geological Survey. Contains modified Copernicus Sentinel data (2026). Images via Google Earth Engine.",
      "Landsatは米国地質調査所提供。Contains modified Copernicus Sentinel data (2026). Google Earth Engine経由。","notice"));
}

function extra(r,root){
  if(sen.includes(r.pass_id))return el("div",{},
    p("The brightest pixels on 15 July, 20 July, 3 August and 30 October all lie within about 30 m of each other. On 2 January 2027 the observer attributed the August and October patches to shallows as well.",
      "7月15日、7月20日、8月3日、10月30日の最も明るい画素は、互いに約30 m以内にあります。観測者は2027年1月2日に、8月と10月の斑点も岩礁の浅瀬と判定しました。"),
    links(a("https://maps.gsi.go.jp/#16/25.735589/123.506274/",bi("GSI map · Tobise","地理院地図 · 飛瀬")),
      a("survey-2026-08.html#senkaku-islands_20260803_L8_116",bi("3 August","8月3日")),
      a("survey-2026-10.html#senkaku-islands_20261030_L9_116",bi("30 October","10月30日")),
      a(root+"peaks.csv",bi("Peak locations","極大位置"))));
  if(ata.includes(r.pass_id))return el("div",{},
    p("On 2 January 2027 the observer attributed the same green water on 1 and 21 December to the coastal shallows. The depths come from a chart surveyed in 1896.",
      "観測者は2027年1月2日に、12月1日と21日に写った同じ緑の海面も沿岸の浅瀬によるものと判定しました。水深は1896年に測量された海図の値です。"),
    links(a("https://doi.org/10.5281/zenodo.25373218",bi("1896 soundings","1896年の水深データ")),
      a("survey-2026-10.html#ata-caldera_20261002_L9_112",bi("2 October","10月2日")),
      a("survey-2026-12.html#ata-caldera_20261221_S2B_60",bi("21 December","12月21日"))));
  return null;
}
function legendFor(k){
  if(k==="comparison")return bi("The same place at the same scale on several dates. Open the figure for detail.",
    "同じ場所を同じ縮尺で並べた複数日の画像です。図を開くと細部を確認できます。");
  if(k.startsWith("reference"))return bi("Comparison scene from another month. Its date is in the image.","別月の比較画像です。撮影日は画像内に示しています。");
  return "";
}
mountSurvey({month:"2026-07",reader:"Claude",labels,overview,extra,legendFor,initialView:r=>
  [...sen,...ata,hsiao].includes(r.pass_id)?"comparison":"A"});

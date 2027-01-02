import { bi, el, clear, add } from "./common.js?v=20";
import { $, a, p, links, mountSurvey } from "./survey-records.js?v=5";

const labels = {
  coast:["Coastal water","沿岸の海色"], shoal:["Shallows or surf","浅瀬・砕波等"],
  negative:["No clear anomaly","明瞭な異常なし"], blocked:["Unreadable","判読困難"]
};
const bay=["rungapapa-knoll_20260414_S2C_129","moutohora-island_20260416_L9_072","moutohora-island_20260419_S2B_129"];
const gulf="little-barrier_20260412_S2B_29", tong="new-hebrides-arc-16-99s_20260407_L8_081";
const files = [
  ["candidates","52 readings","52件の判読"],["passes","5,782 passes","5,782通過の台帳"],
  ["areas","626 areas","626区域の集計"],["days","30 days","30日分の日別集計"],
  ["images","Images and checksums","画像と照合用ハッシュ"]
];

function overview(rows,root) {
  const title=bi("April 2026 · Satellite survey","2026年4月の衛星画像調査");
  document.title=title+" · Submarine Volcano Activity Database";
  const card=(en,ja,descEn,descJa,...urls)=>el("div",{class:"card"},el("strong",{},bi(en,ja)),p(descEn,descJa,"summary"),links(...urls));
  add(clear($("intro")),
    a("validation.html#history",bi("← Image review and validation","← 衛星画像の再判読と検証")),
    el("h1",{},title),
    p("1–30 April UTC · Tier 3 and 4 · Landsat 8/9 and Sentinel-2 · 2 January 2027",
      "4月1～30日 UTC　｜　Tier 3・4　｜　Landsat 8・9、Sentinel-2　｜　2027年1月2日集計","notice"),
    p("Of 5,782 passes, 52 met the review criteria. None gave clear evidence of volcanic discoloration or pumice. Four passes over three areas of New Zealand show turbid coastal water after Cyclone Vaianu passed on 12 April. Clouds prevented assessment of three.","5,782通過のうち、一次検出で候補となった52件を判読しました。火山性の変色水や軽石と判断できる証拠は得られませんでした。ニュージーランドの3区域の4件には、4月12日に通過したサイクロン・ヴァイアヌのあとの濁った沿岸の水が写っています。3件は雲のため判読困難でした。","lead"),
    el("div",{class:"survey-grid"},
      card("14–29 April · Bay of Plenty, New Zealand","4月14～29日 · ニュージーランドのプレンティ湾",
        "Three days (local time) after the cyclone, turquoise water reached about 40 km offshore and covered Rungapapa Knoll. River plumes wrapped around Moutohora Island on 16 and 19 April, and the water had thinned out by 29 April.",
        "サイクロンの通過から3日後（現地時間）、青緑の水が沖へ約40 kmまで広がり、ルンガパパ海丘を覆っていました。4月16日と19日には川の濁りがモウトホラ島を回り込み、29日までに薄れました。",
        a("#"+bay[0],bi("Compare four dates","4日分を比較"))),
      card("12 April · Hauraki Gulf, New Zealand","4月12日 · ニュージーランドのハウラキ湾",
        "The morning after the cyclone, the gulf around Little Barrier Island was turbid wherever it could be seen between the clouds. Ten days later the water around the island was clear.",
        "サイクロンが通過した翌朝、リトルバリア島の周りの湾は、雲の間に見える範囲全体が濁っていました。10日後には島の周りの水は澄んでいました。",
        a("#"+gulf,bi("Compare two dates","2日分を比較"))),
      card("7 April · off Tongariki, Vanuatu","4月7日 · バヌアツのトンガリキ島沖",
        "A pale-blue patch of 0.8 by 0.5 km lay about 3 km off the island, south of the submarine caldera Kuwae. It is probably coastal water carried off by an eddy of the current.",
        "海底カルデラのクワエの南にあるトンガリキ島から沖へ約3 kmの海面に、0.8×0.5 kmの淡い青の斑がありました。潮の渦が運んだ沿岸の水とみられます。",
        a("#"+tong,bi("Compare the images","画像を比較")))),
    links(a("survey-2026-03.html",bi("← March survey","← 3月の調査")),a("#records",bi("Search observations","観測を検索")),a("?result=blocked#records",bi("Unreadable","判読困難")),
      a("#files",bi("Download data","CSVの取得")),a("survey-2026-05.html",bi("May survey →","5月の調査 →"))),
    el("details",{class:"method"},el("summary",{},bi("Coverage and methods","調査範囲と判読方法")),
      p("Of 626 areas, 532 had an A/B view, 11 had only poor or excluded views and 83 had no matching product. A single scene may cover several areas. Each pass is counted once per area.",
        "対象626区域のうち532区域で視認A・Bの通過がありました。11区域は視認不足か品質除外のみで、83区域は該当する画像がありません。同じ画像が複数の区域にまたがる場合は、区域ごとに1通過と数えます。"),
      p("5,779 passes matched the ledger. Fixed thresholds on the other three passes gave three L0. The 631 ledger-only rows were all L0 or LQ and are not counted.",
        "台帳と一致した5,779通過に加え、残る3通過を固定閾値で判定しました。結果は3件ともL0です。台帳のみにある631件はすべてL0かLQで、集計から除きました。"),
      p("Claude reviewed 35 L2 and 17 L3 passes across 41 areas. The triggers were discoloured water (45), the water colour of the whole area (7) and floating material (4); four passes had two triggers. Each pass was read in four views, including one before atmospheric correction, and compared with other dates. Gemini (Google) gave a second opinion on seven unclear passes.",
        "Claudeが判読したのは41区域のL2の35件とL3の17件です。検出の理由は変色水が45件、区域全体の水色の変化が7件、浮遊物が4件で、うち4件は2つの理由に当たります。大気補正前の画像を含む4種類の図を順に読み、ほかの日の画像と比べました。判断に迷った7件はGoogleのGeminiの意見も聞いて判定しました。"),
      p("The final readings were no clear anomaly (29), coastal water (14), shallows or surf (6) and unreadable (3).",
        "判読結果は明瞭な異常なし29件、沿岸の海色14件、浅瀬・砕波など6件、判読困難3件でした。")));
  add(clear($("files")),el("h2",{},bi("Download data","データの取得")),
    el("div",{class:"download"},files.map(([key,en,ja])=>a(root+key+".csv",bi(en,ja)+" · CSV"))),
    p("Modified Landsat data courtesy of the U.S. Geological Survey. Contains modified Copernicus Sentinel data (2026). Images via Google Earth Engine.",
      "Landsatは米国地質調査所提供。Contains modified Copernicus Sentinel data (2026). Google Earth Engine経由。","notice"));
}

function extra(r,root){
  if(bay.includes(r.pass_id) || r.pass_id===gulf)return el("div",{},
    p("Cyclone Vaianu reached the north and east of the North Island on 12 April (local time), with a heavy rain warning for the Bay of Plenty west of Whakatāne.",
      "サイクロン・ヴァイアヌは4月12日（現地時間）に北島の北部と東部へ達し、ファカタネより西のプレンティ湾周辺には大雨警報が出ていました。"),
    links(a("https://www.nzherald.co.nz/the-country/news/nz-getting-a-cyclone-season-cyclone-vaianus-impacts-felt-across-the-north-island/OYPN3WNK7NG7DBAOBYY66VQTCU",bi("NZ Herald, 12 April","NZ Heraldの記事（4月12日）")),a("https://www.kaweraudc.govt.nz/node/2741",bi("Kawerau District Council","カウェラウ地区議会の発表")),
      r.pass_id!==gulf && a("survey-2026-05.html#moutohora-island_20260524_S2C_129",bi("Moutohora Island, 24 May","5月24日のモウトホラ島")),
      r.pass_id!==gulf && a("survey-2026-10.html#moutohora-island_20261016_S2B_129",bi("16 October","10月16日"))));
  if(r.pass_id===tong)return el("div",{},
    links(a("area.html?id=kuwae",bi("Kuwae","クワエ"))));
  return null;
}
function legendFor(k,url){
  if(k==="comparison")return url.includes("bay-of-plenty") ? bi("The Bay of Plenty at the same scale and stretch on 14, 16, 19 and 29 April. Open the figure for detail.",
      "4月14日、16日、19日、29日のプレンティ湾を、同じ縮尺と階調で並べています。図を開くと細部を確認できます。") :
    url.includes("hauraki-gulf") ? bi("The Hauraki Gulf at the same scale and stretch on 12 and 22 April. Open the figure for detail.",
      "4月12日と22日のハウラキ湾を、同じ縮尺と階調で並べています。図を開くと細部を確認できます。") :
    bi("Left: the islands around Kuwae on 7 April. Right: the patch and a coastal eddy off Epi in the same image, and the sea off Tongariki on 15 and 19 April. Open the figure for detail.",
      "左は4月7日のクワエ周辺の島々です。右は同じ画像に写る斑とエピ島の岬の渦、4月15日と19日のトンガリキ島沖です。図を開くと細部を確認できます。");
  if(k.startsWith("reference"))return bi("Comparison scene from another month. Its date is in the image.","別月の比較画像です。撮影日は画像内に示しています。");
  return "";
}
mountSurvey({month:"2026-04",reader:"Claude",labels,overview,extra,legendFor,initialView:r=>
  [...bay,gulf,tong].includes(r.pass_id)?"comparison":"A"});

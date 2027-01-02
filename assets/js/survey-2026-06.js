import { bi, el, clear, add } from "./common.js?v=20";
import { $, a, p, links, mountSurvey } from "./survey-records.js?v=5";

const labels = {
  coast:["Coastal water","沿岸の海色"], shoal:["Shallows or surf","浅瀬・砕波等"],
  owner:["Pumice from Titan Ridge","タイタン海嶺の軽石"],
  negative:["No clear anomaly","明瞭な異常なし"], blocked:["Unreadable","判読困難"]
};
const rafts=["fid-568_20260604_S2B_59","fid-568_20260609_S2C_59"];
const mout=["moutohora-island_20260603_S2C_129","moutohora-island_20260603_L9_072"];
const moko="mokohinau-islands-east_20260601_S2B_29", barrier="little-barrier_20260601_L9_074";
const files = [
  ["candidates","40 readings and decisions","40件の判読と裁定"],["passes","6,038 passes","6,038通過の台帳"],
  ["areas","626 areas","626区域の集計"],["days","30 days","30日分の日別集計"],
  ["images","Images and checksums","画像と照合用ハッシュ"]
];

function overview(rows,root) {
  const title=bi("June 2026 · Satellite survey","2026年6月の衛星画像調査");
  document.title=title+" · Submarine Volcano Activity Database";
  const card=(en,ja,descEn,descJa,...urls)=>el("div",{class:"card"},el("strong",{},bi(en,ja)),p(descEn,descJa,"summary"),links(...urls));
  add(clear($("intro")),
    a("validation.html#history",bi("← Image review and validation","← 衛星画像の再判読と検証")),
    el("h1",{},title),
    p("1–30 June UTC · Tier 3 and 4 · Landsat 8/9 and Sentinel-2 · 2 January 2027",
      "6月1～30日 UTC　｜　Tier 3・4　｜　Landsat 8・9、Sentinel-2　｜　2027年1月2日集計","notice"),
    p("Of 6,038 passes, 40 met the review criteria. The observer identified the pale brown rafts of 4 and 9 June near the Bismarck Sea area fid-568 as pumice from the Titan Ridge eruption. No other pass gave clear evidence of volcanic discoloration or pumice. Clouds prevented assessment of three.","6,038通過のうち、一次検出で候補となった40件を判読しました。観測者は、ビスマルク海の区域fid-568の6月4日と9日の画像に写った淡褐色の漂流物を、タイタン海嶺の噴火で出た軽石と判定しました。ほかの通過では火山性の変色水や軽石と判断できる証拠は得られませんでした。3件は雲のため判読困難でした。","lead"),
    el("div",{class:"survey-grid"},
      card("4 and 9 June · Bismarck Sea","6月4・9日 · ビスマルク海",
        "Rafts of pumice from the eruption of Titan Ridge drifted past the area fid-568, 84 km away, as pale brown streaks and patches. Their reflectance fits pumice better than algae.",
        "噴火中のタイタン海嶺から出た軽石が、84 km離れた区域fid-568を淡褐色の筋や塊になって漂っていました。反射率の特徴は藻類よりも軽石に合います。",
        a("#"+rafts[0],bi("See the rafts on 4 June","6月4日の軽石を見る"))),
      card("3 June · Moutohora Island","6月3日 · モウトホラ島",
        "Turbid water from the mainland coast of New Zealand surrounded the island. It had thinned out by 13 June.",
        "ニュージーランド本土の沿岸から続く濁った水が、島の周りまで広がっていました。6月13日には薄れています。",
        a("#"+mout[0],bi("Compare four dates","4日分を比較"))),
      card("1 June · Mokohinau Islands","6月1日 · モコヒナウ諸島",
        "Blue-green water spread from both island groups on a day of heavy surf, and was gone by 9 June. Sediment stirred up by waves is the likely cause.",
        "砕波の激しい日に、2つの島群の両方から青緑の水が広がり、6月9日には消えていました。波で巻き上げられた堆積物とみられます。",
        a("#"+moko,bi("Compare four dates","4日分を比較")))),
    links(a("survey-2026-05.html",bi("← May survey","← 5月の調査")),a("#records",bi("Search observations","観測を検索")),a("?result=blocked#records",bi("Unreadable","判読困難")),
      a("#files",bi("Download data","CSVの取得")),a("survey-2026-07.html",bi("July survey →","7月の調査 →"))),
    el("details",{class:"method"},el("summary",{},bi("Coverage and methods","調査範囲と判読方法")),
      p("Of 626 areas, 484 had an A/B view, 45 had only poor or excluded views and 97 had no matching product. A single scene may cover several areas. Each pass is counted once per area.",
        "対象626区域のうち484区域で視認A・Bの通過がありました。45区域は視認不足か品質除外のみで、97区域は該当する画像がありません。同じ画像が複数の区域にまたがる場合は、区域ごとに1通過と数えます。"),
      p("6,023 passes matched the ledger. The other 15 passes were screened with fixed thresholds. Four of them were L0. The other eleven came from a Sentinel-2B product of 12 June whose bands are mostly empty, and were excluded. The 629 ledger-only rows were all L0 or LQ and are not counted.",
        "台帳と一致した6,023通過に加え、残る15通過を固定閾値で判定しました。このうち4件はL0でした。11件は大半のバンドが欠けた6月12日のSentinel-2Bの製品によるもので、除外しました。台帳のみにある629件はすべてL0かLQで、集計から除きました。"),
      p("Claude reviewed 28 L2 and 12 L3 passes across 33 areas. They were flagged for water colour (32, one of them also for heat), floating material (6) and the colour of the whole area (2). Each pass was read in four views, including one before atmospheric correction, and compared with other dates. Gemini (Google) gave a second opinion on seven unclear passes in six areas.",
        "Claudeが判読したのは33区域のL2の28件とL3の12件です。検出の理由は変色水が32件（うち1件は熱の候補も兼ねる）、浮遊物が6件、区域全体の海色が2件でした。大気補正前の画像を含む4種類の図を順に読み、ほかの日の画像と比べました。判断に迷った6区域7件はGoogleのGeminiの意見も聞いて判定しました。"),
      p("The final readings were no clear anomaly (21), coastal water (10), shallows or surf (4) and unreadable (3). The observer identified the other two as pumice.",
        "判読結果は明瞭な異常なし21件、沿岸の海色10件、浅瀬・砕波など4件、判読困難3件でした。残る2件は観測者が軽石と判定しました。")));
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
  if(rafts.includes(r.pass_id))return el("div",{},
    p("NASA Earth Observatory describes rafts of pumice that drifted northwest from the eruption in early June, with an image of 4 June. The area itself shows no sign of activity in the clear views of 14, 20 and 24 June.",
      "NASAのEarth Observatoryは、6月上旬に噴火地点から北西へ漂った軽石を、6月4日の画像とともに紹介しています。6月14日、20日、24日の晴れた画像では、この区域に異常は見えません。"),
    links(a("https://science.nasa.gov/earth/earth-observatory/pumice-rafts-encroach-on-admiralty-islands/",bi("NASA Earth Observatory","NASA Earth Observatoryの記事")),
      a("area.html?id=titan-ridge",bi("Titan Ridge","タイタン海嶺"))));
  if(mout.includes(r.pass_id))return el("div",{},
    p("The observer attributed similar water around the island on 16 October to runoff from rivers on the mainland.",
      "10月16日に島の周りで見られた同じような水は、観測者が本土の河川からの流出と判定しています。"),
    links(a("survey-2026-10.html#moutohora-island_20261016_S2B_129",bi("16 October","10月16日"))));
  if(r.pass_id===moko)return links(a("#"+barrier,bi("Little Barrier Island on the same day","同じ日のリトルバリア島")));
  if(r.pass_id===barrier)return links(a("#"+moko,bi("Mokohinau Islands on the same day","同じ日のモコヒナウ諸島")));
  return null;
}
function legendFor(k){
  if(k==="wide")return bi("The rafts on 4 June in a wider scene, and the same place 20 minutes apart. Open the figure for detail.",
    "6月4日の軽石を広い範囲で示し、右に、同じ場所を20分の間をおいて写した2枚を並べています。図を開くと細部を確認できます。");
  if(k==="comparison")return bi("The same place at the same scale on several dates. Open the figure for detail.",
    "同じ場所を同じ縮尺で並べた複数日の画像です。図を開くと細部を確認できます。");
  if(k.startsWith("reference"))return bi("Comparison scene from another month. Its date is in the image.","別月の比較画像です。撮影日は画像内に示しています。");
  return "";
}
mountSurvey({month:"2026-06",reader:"Claude",labels,overview,decision,extra,legendFor,initialView:r=>
  rafts.includes(r.pass_id)?"wide":[...mout,moko].includes(r.pass_id)?"comparison":"A"});

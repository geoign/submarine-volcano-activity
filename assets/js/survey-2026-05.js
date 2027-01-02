import { bi, el, clear, add } from "./common.js?v=20";
import { $, a, p, links, mountSurvey } from "./survey-records.js?v=5";

const labels = {
  coast:["Coastal water","沿岸の海色"], shoal:["Shallows or surf","浅瀬・砕波等"],
  owner:["Pumice from Titan Ridge","タイタン海嶺の軽石"],
  negative:["No clear anomaly","明瞭な異常なし"], blocked:["Unreadable","判読困難"]
};
const rafts="fid-568_20260525_S2B_59", mout="moutohora-island_20260524_S2C_129", ono="onoharajima_20260516_L8_107";
const files = [
  ["candidates","71 readings and decisions","71件の判読と裁定"],["passes","6,282 passes","6,282通過の台帳"],
  ["areas","626 areas","626区域の集計"],["days","31 days","31日分の日別集計"],
  ["images","Images and checksums","画像と照合用ハッシュ"]
];

function overview(rows,root) {
  const title=bi("May 2026 · Satellite survey","2026年5月の衛星画像調査");
  document.title=title+" · Submarine Volcano Activity Database";
  const card=(en,ja,descEn,descJa,...urls)=>el("div",{class:"card"},el("strong",{},bi(en,ja)),p(descEn,descJa,"summary"),links(...urls));
  add(clear($("intro")),
    a("validation.html#history",bi("← Image review and validation","← 衛星画像の再判読と検証")),
    el("h1",{},title),
    p("1–31 May UTC · Tier 3 and 4 · Landsat 8/9 and Sentinel-2 · 2 January 2027",
      "5月1～31日 UTC　｜　Tier 3・4　｜　Landsat 8・9、Sentinel-2　｜　2027年1月2日集計","notice"),
    p("Of 6,282 passes, 71 met the review criteria. The observer identified the pale brown rafts of 25 May at the Bismarck Sea area fid-568 as pumice from the Titan Ridge eruption. No other pass gave clear evidence of volcanic discoloration or pumice. Clouds prevented assessment of four.","6,282通過のうち、一次検出で候補となった71件を判読しました。観測者は、ビスマルク海の区域fid-568の5月25日の画像に写った淡褐色の漂流物を、タイタン海嶺の噴火で出た軽石と判定しました。ほかの通過では火山性の変色水や軽石と判断できる証拠は得られませんでした。4件は雲のため判読困難でした。","lead"),
    el("div",{class:"survey-grid"},
      card("25 May · Bismarck Sea","5月25日 · ビスマルク海",
        "A raft of pumice about 1 km across, from the eruption of Titan Ridge, drifted through the area fid-568, 84 km to the west. It is part of a field of rafts that covers about 100 km² between the clouds.",
        "噴火中のタイタン海嶺から出た軽石が幅約1 kmの塊になり、西へ84 km離れた区域fid-568を漂っていました。雲の間に見えるだけで約100 km²に及ぶ軽石の一部です。",
        a("#"+rafts,bi("See the rafts on 25 May","5月25日の軽石を見る"))),
      card("24 May · Moutohora Island","5月24日 · モウトホラ島",
        "Turbid water from the mainland coast of New Zealand wrapped around the island in swirls.",
        "ニュージーランド本土の沿岸から続く濁った水が、渦を巻いて島を取り囲んでいました。",
        a("#"+mout,bi("Compare four dates","4日分を比較"))),
      card("16 May · Onohara rocks, Miyakejima","5月16日 · 三宅島の大野原島",
        "A faint green band extends about 1 km north-northwest from the rocks. Shallow water and turbidity from the surf explain it.",
        "岩礁から北北西へ約1 kmの淡い緑の帯が延びています。岩礁の浅い水と砕波の濁りが流されたものとみられます。",
        a("#"+ono,bi("Compare three dates","3日分を比較")))),
    links(a("survey-2026-04.html",bi("← April survey","← 4月の調査")),a("#records",bi("Search observations","観測を検索")),a("?result=blocked#records",bi("Unreadable","判読困難")),
      a("#files",bi("Download data","CSVの取得")),a("survey-2026-06.html",bi("June survey →","6月の調査 →"))),
    el("details",{class:"method"},el("summary",{},bi("Coverage and methods","調査範囲と判読方法")),
      p("Of 626 areas, 528 had an A/B view, 16 had only poor or excluded views and 82 had no matching product. A single scene may cover several areas. Each pass is counted once per area.",
        "対象626区域のうち528区域で視認A・Bの通過がありました。16区域は視認不足か品質除外のみで、82区域は該当する画像がありません。同じ画像が複数の区域にまたがる場合は、区域ごとに1通過と数えます。"),
      p("6,278 passes matched the ledger. Fixed thresholds on the other four passes gave three L0 and one L1. The 649 ledger-only rows were all L0 or LQ and are not counted.",
        "台帳と一致した6,278通過に加え、残る4通過を固定閾値で判定しました。結果はL0が3件、L1が1件です。台帳のみにある649件はすべてL0かLQで、集計から除きました。"),
      p("Claude reviewed 49 L2 and 22 L3 passes across 53 areas. They were flagged for water colour (67) and floating material (4). Each pass was read in four views, including one before atmospheric correction, and compared with other dates. Gemini (Google) gave a second opinion on seven unclear passes.",
        "Claudeが判読したのは53区域のL2の49件とL3の22件です。検出の理由は変色水が67件、浮遊物が4件でした。大気補正前の画像を含む4種類の図を順に読み、ほかの日の画像と比べました。判断に迷った7件はGoogleのGeminiの意見も聞いて判定しました。"),
      p("The final readings were no clear anomaly (34), coastal water (20), shallows or surf (12) and unreadable (4). The observer identified the remaining one as pumice.",
        "判読結果は明瞭な異常なし34件、沿岸の海色20件、浅瀬・砕波など12件、判読困難4件でした。残る1件は観測者が軽石と判定しました。")));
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
  if(r.pass_id===rafts)return el("div",{},
    p("The observer also identified the rafts seen in this area on 4 and 9 June as pumice from Titan Ridge.",
      "6月4日と9日にこの区域で見られた漂流物も、観測者がタイタン海嶺の軽石と判定しています。"),
    links(a("survey-2026-06.html#fid-568_20260604_S2B_59",bi("4 June","6月4日")),a("area.html?id=titan-ridge",bi("Titan Ridge","タイタン海嶺"))));
  if(r.pass_id===mout)return el("div",{},
    p("The observer attributed similar water around the island on 16 October to runoff from rivers on the mainland.",
      "10月16日に島の周りで見られた同じような水は、観測者が本土の河川からの流出と判定しています。"),
    links(a("survey-2026-06.html#moutohora-island_20260603_S2C_129",bi("3 June","6月3日")),a("survey-2026-10.html#moutohora-island_20261016_S2B_129",bi("16 October","10月16日"))));
  return null;
}
function legendFor(k){
  if(k==="wide")return bi("The rafts on 25 May in a wider scene, the erupting Titan Ridge three days earlier, and the raft inside the area. Open the figure for detail.",
    "5月25日の軽石を広い範囲で示し、右に、3日前の噴火中のタイタン海嶺と、区域内の軽石を並べています。図を開くと細部を確認できます。");
  if(k==="comparison")return bi("The same place at the same scale on several dates. Open the figure for detail.",
    "同じ場所を同じ縮尺で並べた複数日の画像です。図を開くと細部を確認できます。");
  if(k.startsWith("reference"))return bi("Comparison scene from another month. Its date is in the image.","別月の比較画像です。撮影日は画像内に示しています。");
  return "";
}
mountSurvey({month:"2026-05",reader:"Claude",labels,overview,decision,extra,legendFor,initialView:r=>
  r.pass_id===rafts?"wide":[mout,ono].includes(r.pass_id)?"comparison":"A"});

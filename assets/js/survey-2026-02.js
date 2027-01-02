import { bi, el, clear, add } from "./common.js?v=20";
import { $, a, p, links, mountSurvey } from "./survey-records.js?v=5";

const labels = {
  coast:["Coastal water","沿岸の海色"], shoal:["Shallows or surf","浅瀬・砕波等"],
  mats:["Floating plankton or algae","浮遊プランクトン・藻類"],
  negative:["No clear anomaly","明瞭な異常なし"], blocked:["Unreadable","判読困難"]
};
const compared = ["fid-456_20260213_L9_070", "fid-60_20260213_L9_070"];
const files = [
  ["candidates","36 readings","36件の判読"],["passes","5,386 passes","5,386通過の台帳"],
  ["areas","626 areas","626区域の集計"],["days","28 days","28日分の日別集計"],
  ["images","Images and checksums","画像と照合用ハッシュ"]
];

function overview(rows,root) {
  const title=bi("February 2026 · Satellite survey","2026年2月の衛星画像調査");
  document.title=title+" · Submarine Volcano Activity Database";
  const card=(en,ja,descEn,descJa,...urls)=>el("div",{class:"card"},el("strong",{},bi(en,ja)),p(descEn,descJa,"summary"),links(...urls));
  add(clear($("intro")),
    a("validation.html#history",bi("← Image review and validation","← 衛星画像の再判読と検証")),
    el("h1",{},title),
    p("1–28 February UTC · Tier 3 and 4 · Landsat 8/9 and Sentinel-2 · 2 January 2027",
      "2月1～28日 UTC　｜　Tier 3・4　｜　Landsat 8・9、Sentinel-2　｜　2027年1月2日集計","notice"),
    p("Of 5,386 passes, 36 met the review criteria. None gave clear evidence of volcanic discoloration or pumice. Green filaments on two dates are probably floating plankton or algae. Clouds prevented assessment of six.",
      "5,386通過のうち、一次検出で候補となった36件を判読しました。火山性の変色水や軽石と判断できる証拠は得られませんでした。2件に写る緑の筋は浮遊するプランクトンか藻類とみられます。6件は雲のため判読困難でした。","lead"),
    el("div",{class:"survey-grid"},
      card("13–20 February · fid-60, Lau Basin","2月13～20日 · ラウ海盆のfid-60",
        "Green filaments wound around small eddies on 13 February. They had another shape two days later and were gone by 20 February. No source lies in the area, and floating phytoplankton gathered along a front is the likely explanation.",
        "2月13日、緑の筋が小さな渦に沿って延びていました。2日後には形が変わり、20日には見えなくなっています。区域の中に出どころはなく、潮目に集まった植物プランクトンとみられます。",
        a("#fid-60_20260213_L9_070",bi("Compare three dates","3日分を比較"))),
      card("13 February · fid-456, northern Tonga arc","2月13日 · 北トンガ弧のfid-456",
        "A blue spot 350–460 m across stays in the same place until 27 April. It is the shallow top of the edifice, brighter than a bank whose top is 28 m deep. The GEBCO 2026 grid gives 125 m here.",
        "幅350～460 mの青い斑が4月27日まで同じ位置に写っています。火山体の浅い頂上で、頂部の水深が28 mの浅瀬より明るく見えます。GEBCO 2026の格子ではここは水深125 mです。",
        a("#fid-456_20260213_L9_070",bi("Compare three places","3か所を比較"))),
      card("27 February · Penguin Island, South Shetland Islands","2月27日 · サウスシェトランド諸島のペンギン島",
        "Turbid water from the glacier coast of King George Island passed both sides of the island and continued for several kilometres to the southeast.",
        "キングジョージ島の氷河の海岸から出た濁った水が、島の両側を通り、南東へ数km続いていました。",
        a("#penguin-island_20260227_L8_217",bi("View the record","記録を見る")))),
    links(a("survey-2026-01.html",bi("← January survey","← 1月の調査")),a("#records",bi("Search observations","観測を検索")),a("?result=blocked#records",bi("Unreadable","判読困難")),
      a("#files",bi("Download data","CSVの取得")),a("survey-2026-03.html",bi("March survey →","3月の調査 →"))),
    el("details",{class:"method"},el("summary",{},bi("Coverage and methods","調査範囲と判読方法")),
      p("Of 626 areas, 517 had an A/B view, 27 had only poor or excluded views and 82 had no matching product. A single scene may cover several areas. Each pass is counted once per area.",
        "対象626区域のうち517区域で視認A・Bの通過がありました。27区域は視認不足か品質除外のみで、82区域は該当する画像がありません。同じ画像が複数の区域にまたがる場合は、区域ごとに1通過と数えます。"),
      p("5,382 passes matched the ledger. Fixed thresholds on the other four passes gave three L0 and one L1. The 593 ledger-only rows were all L0 or LQ and are not counted.",
        "台帳と一致した5,382通過に加え、残る4通過を固定閾値で判定しました。結果はL0が3件、L1が1件です。台帳のみにある593件はすべてL0かLQで、集計から除きました。"),
      p("Claude reviewed 27 L2 and 9 L3 passes across 28 areas. The triggers were discoloured water (32) and floating material (4). Each pass was read in four views, including one before atmospheric correction, and compared with other dates. Gemini (Google) gave a second opinion on two passes.",
        "Claudeが判読したのは28区域のL2の27件とL3の9件です。検出の理由は変色水が32件、浮遊物が4件です。大気補正前の画像を含む4種類の図を順に読み、ほかの日の画像と比べました。2件はGoogleのGeminiの意見も聞いて判定しました。"),
      p("The final readings were no clear anomaly (14), coastal water (6), shallows or surf (8), floating plankton or algae (2) and unreadable (6).",
        "判読結果は明瞭な異常なし14件、沿岸の海色6件、浅瀬・砕波など8件、浮遊するプランクトンか藻類2件、判読困難6件でした。")));
  add(clear($("files")),el("h2",{},bi("Download data","データの取得")),
    el("div",{class:"download"},files.map(([key,en,ja])=>a(root+key+".csv",bi(en,ja)+" · CSV"))),
    p("Modified Landsat data courtesy of the U.S. Geological Survey. Contains modified Copernicus Sentinel data (2026). Images via Google Earth Engine.",
      "Landsatは米国地質調査所提供。Contains modified Copernicus Sentinel data (2026). Google Earth Engine経由。","notice"));
}

function extra(r){
  if(r.pass_id==="fid-60_20260213_L9_070")return el("div",{},
    p("Blooms of nitrogen-fixing plankton, mostly Trichodesmium, are known around the Tonga arc, where submarine vents supply iron (Bonnet and others, 2023).",
      "トンガ弧の周辺では、海底の熱水が運ぶ鉄を使って、窒素を固定するプランクトン（主にトリコデスミウム）が大量に増えることが知られています（Bonnetほか、2023年）。"),
    links(a("https://doi.org/10.1126/science.abq4654",bi("Bonnet et al. 2023, Science 380, 812–817","Bonnet et al. 2023, Science 380, 812–817")),a("https://www.geotraces.org/?p=27952",bi("GEOTRACES, iron from the Tonga arc","GEOTRACESの解説（英語）"))));
  if(r.pass_id==="fid-456_20260213_L9_070")return links(a("survey-2026-01.html#fid-433_20260121_L9_069",bi("fid-433, 21 January","1月21日のfid-433")),a("survey-2026-01.html#tonga-arc-16-96s_20260121_L9_069",bi("Tonga Arc 16.96S","トンガ弧南緯16.96度")));
  return null;
}
function legendFor(k,url){
  if(k==="comparison")return url.includes("northern-tonga-tops") ? bi("Left: fid-433, the mean of six passes from December 2025 to May 2026. Middle: fid-456, the mean of two passes. Right: Tonga Arc 16.96S at the same scale and stretch. Open the figure for detail.",
      "左はfid-433で、2025年12月から2026年5月までの6回の通過の平均です。中央はfid-456で、2回の平均です。右のトンガ弧南緯16.96度も同じ縮尺と階調で並べています。図を開くと細部を確認できます。") :
    bi("The sea around fid-60 at the same scale and stretch on 13, 15 and 20 February. Open the figure for detail.",
      "2月13日、15日、20日のfid-60周辺を、同じ縮尺と階調で並べています。図を開くと細部を確認できます。");
  if(k.startsWith("reference"))return bi("Comparison scene from another month. Its date is in the image.","別月の比較画像です。撮影日は画像内に示しています。");
  return "";
}
mountSurvey({month:"2026-02",reader:"Claude",labels,overview,extra,legendFor,initialView:r=>compared.includes(r.pass_id)?"comparison":"A"});

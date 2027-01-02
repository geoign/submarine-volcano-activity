import { bi, el, clear, add } from "./common.js?v=20";
import { $, a, p, links, mountSurvey } from "./survey-records.js?v=5";

const labels = {
  coast:["Coastal water","沿岸の海色"], shoal:["Shallows or surf","浅瀬・砕波等"],
  negative:["No clear anomaly","明瞭な異常なし"], blocked:["Unreadable","判読困難"]
};
const compared = ["fid-433_20260121_L9_069", "tonga-arc-16-96s_20260121_L9_069"];
const files = [
  ["candidates","39 readings","39件の判読"],["passes","6,295 passes","6,295通過の台帳"],
  ["areas","626 areas","626区域の集計"],["days","31 days","31日分の日別集計"],
  ["images","Images and checksums","画像と照合用ハッシュ"]
];

function overview(rows,root) {
  const title=bi("January 2026 · Satellite survey","2026年1月の衛星画像調査");
  document.title=title+" · Submarine Volcano Activity Database";
  const card=(en,ja,descEn,descJa,...urls)=>el("div",{class:"card"},el("strong",{},bi(en,ja)),p(descEn,descJa,"summary"),links(...urls));
  add(clear($("intro")),
    a("validation.html#history",bi("← Image review and validation","← 衛星画像の再判読と検証")),
    el("h1",{},title),
    p("1–31 January UTC · Tier 3 and 4 · Landsat 8/9 and Sentinel-2 · 2 January 2027",
      "1月1～31日 UTC　｜　Tier 3・4　｜　Landsat 8・9、Sentinel-2　｜　2027年1月2日集計","notice"),
    p("Of 6,295 passes, 39 met the review criteria. None gave clear evidence of volcanic discoloration or pumice. At fid-433, an edifice of the northern Tonga arc, a ring 1.9 km across shows on the seabed. Clouds prevented assessment of three.",
      "6,295通過のうち、一次検出で候補となった39件を判読しました。火山性の変色水や軽石と判断できる証拠は得られませんでした。北トンガ弧の火山体（fid-433）では、海底にある直径1.9 kmの輪が透けて写っています。3件は雲のため判読困難でした。","lead"),
    el("div",{class:"survey-grid"},
      card("21 January · fid-433, northern Tonga arc","1月21日 · 北トンガ弧のfid-433",
        "The mean of six clear passes shows a faint blue ring with a high inside it, in the same place each time. It is the seabed, probably the rim of a crater or caldera a few tens of metres deep, although a reef could have the same shape. The GEBCO 2026 grid gives 604 m here.",
        "晴れた6回の通過を平均すると、淡い青の輪と内側の高まりが現れます。位置は毎回同じです。写っているのは水深数十 mの海底で、火口かカルデラの縁とみられますが、礁が同じ形をつくる可能性もあります。GEBCO 2026の格子ではここは水深604 mです。",
        a("#fid-433_20260121_L9_069",bi("Compare three places","3か所を比較"))),
      card("21 January · Tonga Arc 16.96S","1月21日 · トンガ弧南緯16.96度",
        "A blue patch about 2 km across marks the shallowest part of the rim, whose top is 28 m deep. It has the same shape on five other dates.",
        "幅約2 kmの青い斑は縁の最も浅い部分です。頂部の水深は28 mです。ほかの5日の画像にも同じ形で写っています。",
        a("#tonga-arc-16-96s_20260121_L9_069",bi("View the record","記録を見る"))),
      card("21 January · fid-632, off Urup, Kuril Islands","1月21日 · 千島列島のウルップ島沖、fid-632",
        "White wisps stream from the cloud-covered island to the edge of the area. They are bright in near infrared and about 5 °C colder than the sea, as ice cloud or blown snow is.",
        "雲に覆われた島から、区域の縁まで白い筋が延びています。近赤外でも明るく、周りの海面より約5 °C低温なので、氷の雲か飛雪とみられます。",
        a("#fid-632_20260121_L8_102",bi("View the record","記録を見る")))),
    links(a("#records",bi("Search observations","観測を検索")),a("?result=blocked#records",bi("Unreadable","判読困難")),
      a("#files",bi("Download data","CSVの取得")),a("survey-2026-02.html",bi("February survey →","2月の調査 →"))),
    el("details",{class:"method"},el("summary",{},bi("Coverage and methods","調査範囲と判読方法")),
      p("Of 626 areas, 535 had an A/B view, 8 had only poor or excluded views and 83 had no matching product. A single scene may cover several areas. Each pass is counted once per area.",
        "対象626区域のうち535区域で視認A・Bの通過がありました。8区域は視認不足か品質除外のみで、83区域は該当する画像がありません。同じ画像が複数の区域にまたがる場合は、区域ごとに1通過と数えます。"),
      p("6,291 passes matched the ledger. Fixed thresholds on the other four passes gave two L0 and two L1. The 690 ledger-only rows were all L0 or LQ and are not counted.",
        "台帳と一致した6,291通過に加え、残る4通過を固定閾値で判定しました。結果はL0が2件、L1が2件です。台帳のみにある690件はすべてL0かLQで、集計から除きました。"),
      p("Claude reviewed 25 L2 and 14 L3 passes across 30 areas. The triggers were discoloured water (35) and floating material (5); one pass had two triggers. Each pass was read in four views, including one before atmospheric correction, and compared with other dates. Gemini (Google) gave a second opinion on two passes.",
        "Claudeが判読したのは30区域のL2の25件とL3の14件です。検出の理由は変色水が35件、浮遊物が5件で、うち1件は2つの理由に当たります。大気補正前の画像を含む4種類の図を順に読み、ほかの日の画像と比べました。2件はGoogleのGeminiの意見も聞いて判定しました。"),
      p("The final readings were no clear anomaly (17), coastal water (11), shallows or surf (8) and unreadable (3).",
        "判読結果は明瞭な異常なし17件、沿岸の海色11件、浅瀬・砕波など8件、判読困難3件でした。")));
  add(clear($("files")),el("h2",{},bi("Download data","データの取得")),
    el("div",{class:"download"},files.map(([key,en,ja])=>a(root+key+".csv",bi(en,ja)+" · CSV"))),
    p("Modified Landsat data courtesy of the U.S. Geological Survey. Contains modified Copernicus Sentinel data (2026). Images via Google Earth Engine.",
      "Landsatは米国地質調査所提供。Contains modified Copernicus Sentinel data (2026). Google Earth Engine経由。","notice"));
}

function extra(r){
  if(r.pass_id==="fid-433_20260121_L9_069")return links(a("#tonga-arc-16-96s_20260121_L9_069",bi("Tonga Arc 16.96S","トンガ弧南緯16.96度")),a("survey-2026-02.html#fid-456_20260213_L9_070",bi("fid-456, 13 February","2月13日のfid-456")));
  if(r.pass_id==="tonga-arc-16-96s_20260121_L9_069")return links(a("#fid-433_20260121_L9_069",bi("fid-433, 21 January","1月21日のfid-433")));
  return null;
}
function legendFor(k,url){
  if(k==="comparison")return bi("Left: fid-433, the mean of six passes from December 2025 to May 2026. Middle: fid-456, the mean of two passes. Right: Tonga Arc 16.96S at the same scale and stretch. Open the figure for detail.",
      "左はfid-433で、2025年12月から2026年5月までの6回の通過の平均です。中央はfid-456で、2回の平均です。右のトンガ弧南緯16.96度も同じ縮尺と階調で並べています。図を開くと細部を確認できます。");
  if(k.startsWith("reference"))return bi("Comparison scene from another month. Its date is in the image.","別月の比較画像です。撮影日は画像内に示しています。");
  return "";
}
mountSurvey({month:"2026-01",reader:"Claude",labels,overview,extra,legendFor,initialView:r=>compared.includes(r.pass_id)?"comparison":"A"});

import { bi, el, clear, add } from "./common.js?v=20";
import { $, a, p, links, mountSurvey } from "./survey-records.js?v=5";

const labels = {
  coast:["Coastal water","沿岸の海色"], shoal:["Shallows or surf","浅瀬・砕波等"],
  negative:["No clear anomaly","明瞭な異常なし"], blocked:["Unreadable","判読困難"]
};
const compared = ["bridgeman-island_20260328_S2B_95"];
const files = [
  ["candidates","48 readings","48件の判読"],["passes","5,849 passes","5,849通過の台帳"],
  ["areas","626 areas","626区域の集計"],["days","31 days","31日分の日別集計"],
  ["images","Images and checksums","画像と照合用ハッシュ"]
];

function overview(rows,root) {
  const title=bi("March 2026 · Satellite survey","2026年3月の衛星画像調査");
  document.title=title+" · Submarine Volcano Activity Database";
  const card=(en,ja,descEn,descJa,...urls)=>el("div",{class:"card"},el("strong",{},bi(en,ja)),p(descEn,descJa,"summary"),links(...urls));
  add(clear($("intro")),
    a("validation.html#history",bi("← Image review and validation","← 衛星画像の再判読と検証")),
    el("h1",{},title),
    p("1–31 March UTC · Tier 3 and 4 · Landsat 8/9 and Sentinel-2 · 2 January 2027",
      "3月1～31日 UTC　｜　Tier 3・4　｜　Landsat 8・9、Sentinel-2　｜　2027年1月2日集計","notice"),
    p("Of 5,849 passes, 48 met the review criteria. None gave clear evidence of volcanic discoloration or pumice. Pale water off Bridgeman Island on 28 March left the shore as it did on four days in January and February. Clouds prevented assessment of three.",
      "5,849通過のうち、一次検出で候補となった48件を判読しました。火山性の変色水や軽石と判断できる証拠は得られませんでした。3月28日のブリッジマン島の淡い水は、1月と2月の4日間と同じ岸から出ていました。3件は雲のため判読困難でした。","lead"),
    el("div",{class:"survey-grid"},
      card("28 March · Bridgeman Island, off the Antarctic Peninsula","3月28日 · 南極半島沖のブリッジマン島",
        "Pale blue turbid water left the northwest shore and curled north for about 1.5 km. Similar water left the same shore on four days in January and February. The author judged it to be ordinary coastal discoloration.",
        "淡い青の濁った水が北西の岸から出て、北へ約1.5 km延びていました。1月と2月の4日間にも、同じ岸から似た水が出ています。作者は海岸線沿いにふだんから見られる変色と判定しました。",
        a("#bridgeman-island_20260328_S2B_95",bi("Compare four dates","4日分を比較"))),
      card("8 and 13 March · fid-64, a shoal","3月8日・13日 · 浅瀬のfid-64",
        "A diamond-shaped blue patch has the same position and outline on both dates and in April and May. It is the top of a shoal.",
        "菱形の青い斑は両日とも同じ位置にあり、4月と5月の画像とも輪郭が重なります。浅瀬の頂部です。",
        a("#fid-64_20260308_S2C_29",bi("View the record","記録を見る"))),
      card("1 March · Tofua Arc at 17.8S","3月1日 · トフア弧南緯17.8度",
        "A pale streak 2.8 km long shifts by 60–90 m between the blue and shortwave infrared bands. Only something high in the air does so: it is a contrail or thin cirrus.",
        "長さ2.8 kmの淡い筋は青と短波赤外のバンドの間で位置が60～90 mずれています。上空の高い所にあるものだけに生じるずれなので、飛行機雲か薄い巻雲です。",
        a("#tofua-arc-at-17-8s_20260301_L9_070",bi("View the record","記録を見る")))),
    links(a("survey-2026-02.html",bi("← February survey","← 2月の調査")),a("#records",bi("Search observations","観測を検索")),a("?result=blocked#records",bi("Unreadable","判読困難")),
      a("#files",bi("Download data","CSVの取得")),a("survey-2026-04.html",bi("April survey →","4月の調査 →"))),
    el("details",{class:"method"},el("summary",{},bi("Coverage and methods","調査範囲と判読方法")),
      p("Of 626 areas, 530 had an A/B view, 14 had only poor or excluded views and 82 had no matching product. A single scene may cover several areas. Each pass is counted once per area.",
        "対象626区域のうち530区域で視認A・Bの通過がありました。14区域は視認不足か品質除外のみで、82区域は該当する画像がありません。同じ画像が複数の区域にまたがる場合は、区域ごとに1通過と数えます。"),
      p("5,845 passes matched the ledger. Fixed thresholds on the other four passes gave two L0, one L2 and one L3. The 648 ledger-only rows were all L0 or LQ and are not counted.",
        "台帳と一致した5,845通過に加え、残る4通過を固定閾値で判定しました。結果はL0が2件、L2が1件、L3が1件です。台帳のみにある648件はすべてL0かLQで、集計から除きました。"),
      p("Claude reviewed 35 L2 and 13 L3 passes across 42 areas. The triggers were discoloured water (43), the water colour of the whole area (3) and floating material (3); one pass had two triggers. Each pass was read in four views, including one before atmospheric correction, and compared with other dates. Gemini (Google) gave a second opinion on three passes.",
        "Claudeが判読したのは42区域のL2の35件とL3の13件です。検出の理由は変色水が43件、区域全体の水色の変化が3件、浮遊物が3件で、うち1件は2つの理由に当たります。大気補正前の画像を含む4種類の図を順に読み、ほかの日の画像と比べました。3件はGoogleのGeminiの意見も聞いて判定しました。"),
      p("The final readings were no clear anomaly (33), coastal water (8), shallows or surf (4) and unreadable (3).",
        "判読結果は明瞭な異常なし33件、沿岸の海色8件、浅瀬・砕波など4件、判読困難3件でした。")));
  add(clear($("files")),el("h2",{},bi("Download data","データの取得")),
    el("div",{class:"download"},files.map(([key,en,ja])=>a(root+key+".csv",bi(en,ja)+" · CSV"))),
    p("Modified Landsat data courtesy of the U.S. Geological Survey. Contains modified Copernicus Sentinel data (2026). Images via Google Earth Engine.",
      "Landsatは米国地質調査所提供。Contains modified Copernicus Sentinel data (2026). Google Earth Engine経由。","notice"));
}

function extra(r){
  return null;
}
function legendFor(k,url){
  if(k==="comparison")return bi("Bridgeman Island at the same scale and stretch on 18 and 31 January, 12 February and 28 March. Open the figure for detail.",
      "1月18日、1月31日、2月12日、3月28日のブリッジマン島を、同じ縮尺と階調で並べています。図を開くと細部を確認できます。");
  if(k.startsWith("reference"))return bi("Comparison scene from another month. Its date is in the image.","別月の比較画像です。撮影日は画像内に示しています。");
  return "";
}
mountSurvey({month:"2026-03",reader:"Claude",labels,overview,extra,legendFor,initialView:r=>compared.includes(r.pass_id)?"comparison":"A"});

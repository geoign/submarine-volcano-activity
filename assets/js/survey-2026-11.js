import { bi, el, clear, add } from "./common.js?v=20";
import { $, a, p, links, mountSurvey } from "./survey-records.js?v=1";

const labels = {
  owner:["Pelorus Reef · pumice and water","ペロラス礁 · 軽石と変色水"], haze:["Sunlit haze","光を受けたもや"],
  coast:["Pale coastal water","沿岸の淡色域"], shoal:["Shallows or surf","浅瀬・砕波等"],
  negative:["No clear anomaly","明瞭な異常なし"], blocked:["Unreadable","判読困難"]
};
const fid="fid-442_20261120_L8_070";
const areaAta="ata_20261122_S2B_86", east="fid-405_20261122_S2B_86";
const raftLinks=()=>[a("#"+fid,"fid-442 · 11/20"),a("#"+areaAta,"Ata · 11/22"),a("#"+east,"fid-405 · 11/22")];
const files = [
  ["candidates","43 observations and decisions","43件の判読と裁定"],["passes","6,134 passes","6,134通過の台帳"],
  ["areas","626 areas","626区域の集計"],["days","30 days","30日分の日別集計"],
  ["images","Images and checksums","画像と照合用ハッシュ"],["fid-442","20 November reflectance samples","11月20日の反射率"]
];
function overview(rows,root) {
  const title=bi("November 2026 · Satellite survey","2026年11月の衛星画像調査");
  document.title=title+" · Submarine Volcano Activity Database";
  const card=(en,ja,descEn,descJa,urls)=>el("div",{class:"card"},
    el("strong",{},bi(en,ja)),p(descEn,descJa,"summary"),links(...urls));
  add(clear($("intro")),
    a("validation.html#history",bi("← Image review and validation","← 衛星画像の再判読と検証")),
    el("h1",{},title),
    p("1–30 November UTC · Tier 3 and 4 · Landsat 8/9 and Sentinel-2 · Snapshot of 31 December",
      "11月1～30日 UTC　｜　Tier 3・4　｜　Landsat 8・9、Sentinel-2　｜　12月31日集計","notice"),
    p("The observer attributed discoloured water and pumice on 20 and 22 November to the Pelorus Reef eruption. Three areas recorded its effects on two dates.",
      "観測者は11月20日と22日の変色水と軽石ラフトを、ペロラス礁の噴火によるものと判定しました。同じ噴火の影響を2日間、3区域で捉えています。","lead"),
    el("div",{class:"survey-grid"},
      card("Follow the green band","変色水の広がり","The 20 November scene spans 48 km. Compare the band with the 22 November observations in Tonga.",
        "20日の広域図は幅48 kmです。22日のトンガの2区域と比較できます。",raftLinks()),
      card("4 decisions on 43 candidates","一次候補43件のうち4件を裁定","Three records relate to Pelorus Reef. The orange bands on 11 November were sunlit haze.",
        "3件はペロラス礁に関連します。11日の橙色の帯は光を受けたもやで、変色水から除外しました。",
        [a("?result=owner#records",bi("Eruption effects","噴火の影響")),a("#fid-192_20261111_S2C_131","fid-192 · 11/11")]),
      card("25 Landsat rechecks","Landsat全25件を再確認","19 were initially negative. Three observations were unreadable after review.",
        "初回陰性19件を含む全件を精査しました。最終的に3件は判読困難でした。",
        [a("?sat=neg#records",bi("Initially negative","初回陰性")),a("?result=blocked#records",bi("Unreadable","判読困難"))])),
    links(a("#records",bi("Search observations","観測を検索")),a("#files",bi("Download data","CSVの取得")),
      a("survey-2026-12.html",bi("December survey →","12月の調査 →"))),
    el("details",{class:"method"},el("summary",{},bi("Coverage and interpretation","調査範囲と判読方法")),
      p("Of 626 areas, 518 had at least one A or B view. 25 had only poor or excluded views and 83 had no matching daytime product. The catalogue contains 6,134 passes and 43 candidates in 35 areas.",
        "対象626区域のうち518区域で視認区分A・Bの通過がありました。25区域は視認不足か品質除外のみ、83区域は該当製品なしです。延べ6,134通過のうち35区域の43件が一次候補でした。"),
      p("5,539 passes matched the monitoring ledger. Fixed thresholds were applied to another 595 Landsat passes. The two methods can yield different flag rates. 1,006 ledger-only L0/LQ records are outside this catalogue.",
        "既存台帳と一致した5,539通過に、固定閾値で処理したLandsatの595通過を加えました。手法によって検出率が異なります。台帳だけにあるL0・LQの1,006件は集計外です。"),
      p("Codex reviewed the 30 L2 and 13 L3 candidates only. All Landsat candidates received three readings and a check against uncorrected imagery. Gemini 4 Neon provided second opinions on fid-442, Lipang and Ata Caldera. The automated event catalogue is separate.",
        "CodexはL2の30件とL3の13件だけを判読し、Landsatは3回の判読に加え補正前後も比較しました。fid-442、Lipang、阿多カルデラではGemini 4 Neonの所見も照合しました。通常監視の事例集計は別に管理しています。")));
  add(clear($("files")),el("h2",{},bi("Download data","データの取得")),
    el("div",{class:"download"},files.map(([key,en,ja])=>a(root+key+".csv",bi(en,ja)+" · CSV"))),
    p("Modified Landsat data courtesy of the U.S. Geological Survey. Contains modified Copernicus Sentinel data (2026). Images via Google Earth Engine.",
      "Landsatは米国地質調査所提供。Contains modified Copernicus Sentinel data (2026). Google Earth Engine経由。","notice"));
}
function decision(r){
  return el("div",{class:"decision"},el("strong",{},bi("Observer decision","観測者裁定")),
    r.final==="haze" ? p("The orange bands align with cloud patterns. Sunlit haze explains the colour. Excluded from water observations.",
      "雲の配向と整合するため、光を受けたもやと判定し、変色水から除外しました。") :
    p("Discoloured water and a pumice raft from the eruption at Pelorus Reef.",
      "ペロラス礁の噴火に伴う変色水と軽石ラフトです。"),
    el("small",{},r.observer_jst+" JST"));
}
function extra(r,root){
  if (r.final!=="owner") return null;
  return el("div",{},r.pass_id===fid ?
    p("The green band crosses the yellow boundary about 25 km from Pelorus Reef (orange). The raft appears outside fid-442 in the northeast of the wide scene.",
      "橙枠のペロラス礁から約25 km先で緑の帯が黄枠を横切ります。軽石ラフトは広域図の北東側、fid-442の区域外に写っています。") :
    p("Ata in Tonga and fid-405 share one Sentinel-2B image. Count these two records as one observation of the same phenomenon.",
      "トンガのAtaとfid-405は同じSentinel-2B画像です。2区域で捉えた一つの現象として扱います。"),
    links(...raftLinks(),a("area.html?id="+encodeURIComponent(r.source_area),bi("Pelorus Reef","ペロラス礁")),
      a(root+"fid-442.csv",bi("20 November measurements","20日の測定値"))));
}
function legendFor(k){
  if(k==="strand")return bi("Northeast corner of the 20 November scene. The narrow tan streaks are also bright in near infrared.","20日の広域図の北東端。薄茶色の細い筋は近赤外でも明るく写ります。");
  if(k==="overlap")return bi("The straight seam crosses the largest flag. Purple indicates missing data.","最大の検出域に画像の継ぎ目が重なります。紫は欠測です。");
  return "";
}
mountSurvey({month:"2026-11",labels,overview,decision,extra,legendFor,
  initialView:r=>r.pass_id===fid?"wide":r.photos.has("detail")?"detail":"A"});

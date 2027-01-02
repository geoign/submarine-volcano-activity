import { bi, el, clear, add } from "./common.js?v=20";
import { $, a, p, links, areaURL, mountSurvey } from "./survey-records.js?v=5";

const labels = {
  owner:["Observer · discoloured water","裁定済みの変色水"], water:["Possible discoloured water","変色水候補"],
  coast:["Pale coastal water","沿岸の淡色域"], shoal:["Shallows or surf","浅瀬・砕波等"],
  negative:["No clear anomaly","明瞭な異常なし"], blocked:["Unreadable","判読困難"]
};
const files = [
  ["candidates","75 observations and decisions","75件の判読と裁定"],["passes","5,303 passes","5,303通過の台帳"],
  ["areas","626 areas","626区域の集計"],["days","29 days","29日分の日別集計"],
  ["images","Images and checksums","画像と照合用ハッシュ"],["ata-north","Ata · reflectance samples","阿多の測定値"]
];
function overview(rows,root) {
  const title = bi("December 2026 · Satellite survey","2026年12月の衛星画像調査");
  document.title = title+" · Submarine Volcano Activity Database";
  const card = (en,ja,descEn,descJa,urls) => el("div",{class:"card"},
    el("strong",{},bi(en,ja)), p(descEn,descJa,"summary"),links(...urls));
  const dated = id => {
    const r=rows.find(x=>x.pass_id===id);
    return a("#"+id,r.name+" · "+r.time.slice(5,10).replace("-","/"));
  };
  add(clear($("intro")),
    a("validation.html#history",bi("← Image review and validation","← 衛星画像の再判読と検証")),
    el("h1",{},title),
    p("1–29 December UTC · Tier 3 and 4 · Landsat 8/9 and Sentinel-2 · Snapshot of 31 December",
      "12月1～29日 UTC　｜　Tier 3・4　｜　Landsat 8・9、Sentinel-2　｜　12月31日集計","notice"),
    p("Screening flagged 75 of 5,303 passes in 35 areas. The observer recorded discoloured water twice. Its origin remains uncertain in both observations.",
      "5,303通過のうち35区域の75件が一次候補でした。観測者は2件を変色水と判定しました。いずれも火山性は不明です。","lead"),
    el("div",{class:"survey-grid"},
      card("4 observer decisions","観測者の裁定　4件","Discoloured water at Isla Darwin and Balintang, coastal shallows at Ata Caldera on two dates. Each applies only to the specified image.",
        "Isla DarwinとBalintangは変色水、阿多カルデラの2日分は沿岸の浅瀬です。裁定は指定された撮影日の画像に限ります。",
        [dated("isla-darwin_20261229_S2B_40"),dated("balintang_20261217_S2B_3"),dated("ata-caldera_20261221_S2B_60"),dated("ata-caldera_20261201_S2B_60")]),
      card("2 tentative observations","変色水候補　2件","Isla Darwin on 9 and 19 Dec. Cause unknown.",
        "Isla Darwinの9・19日。起源は未確定です。",
        [a("?result=water#records",bi("Compare candidates","候補を見る"))]),
      card("18 negative readings rechecked","Landsatの初回陰性　18件","All 24 Landsat candidates received three readings. Three Sentinel-2 passes were unreadable.",
        "Landsat候補24件を各3回判読しました。判読困難はSentinel-2の3件です。",
        [a("?sat=neg#records",bi("Rechecks","陰性再確認")),a("?result=blocked#records",bi("Unreadable","判読困難"))])),
    links(a("#records",bi("Search observations","観測を検索")),a("#files",bi("Download tables","CSVの取得"))),
    el("details",{class:"method"},el("summary",{},bi("Coverage and interpretation","範囲と判読方法")),
      p("507 of 626 areas had at least one A or B view. 36 had only poor or excluded views and 83 had no matching product. The catalogue ends on 29 December and excludes later additions.",
        "対象626区域のうち507区域で視認区分A・Bの通過がありました。36区域は視認不足か品質除外のみ、83区域は該当製品なしです。30・31日と目録作成後の追加分は含みません。"),
      p("Fixed thresholds yielded 49 L2 and 26 L3 candidates. 2,608 L1 passes were below threshold, 2,074 L0 passes had insufficient visibility and 546 LQ passes failed quality checks. The survey is separate from automated episode classifications.",
        "固定閾値でL2が49件、L3が26件。候補外のL1が2,608件、視認不足のL0が2,074件、品質除外のLQが546件です。自動監視の事例分類は保持しています。"),
      p("Codex read only the 75 candidates, twice, with a third reading for 53. The same model can repeat an error. Additional dates, bands and selected Gemini 4 Neon opinions informed the synthesis. Multiple passes may show the same feature.",
        "一次候補75件だけをCodexで2回判読し、53件を追加精査しました。同一モデルで誤りが重なる可能性があります。別の日や波長の画像と、一部はGemini 4 Neonの参考所見も照合しました。同じ現象が複数の通過に含まれることがあります。")));
  add(clear($("files")),el("h2",{},bi("Download data","データの取得")),
    el("div",{class:"download"},files.map(([key,en,ja])=>a(root+key+".csv",bi(en,ja)+" · CSV"))),
    p("Modified Landsat data courtesy of the U.S. Geological Survey. Contains modified Copernicus Sentinel data (2026). Images via Google Earth Engine.",
      "Landsatは米国地質調査所提供。Contains modified Copernicus Sentinel data (2026). Google Earth Engine経由。","notice"));
}

mountSurvey({
  month:"2026-12",revision:"?v=2",labels,overview,
  initialView:r=>["points","detail","A"].find(k=>r.photos.has(k)),
  legendFor:view=>view==="points" ? bi("1 Dec above, 21 Dec below. The outline marks the northern boundary. C and D are inside, A and B outside.","上段が1日、下段が21日。水色線が北縁です。C・Dは区域内、A・Bは区域外です。"): "",
  decision:r=>el("div",{class:"decision"},
        ...(r.final==="owner" ? [el("strong",{},bi("Observer decision · Discoloured water","観測者裁定 · 変色水として記録")),
        p("Volcanic origin unknown. The initial assessment was unresolved.","火山性は不明。裁定前は要確認でした。")] :
        [el("strong",{},bi("Observer decision · Coastal shallows","観測者裁定 · 沿岸の浅瀬")),p(r.observer_note_en,r.observer_note_ja)]),
        el("small",{},r.observer_jst+" JST")),
  extra:(r,root)=>[r.final==="water" && p("Cause unknown. No observer decision recorded.","起源不明。観測者による裁定はありません。","notice"),
      r.photos.has("points") && el("div",{},p("The wide views on 1 December missed this feature. In 400 m squares inside the boundary, 86 of 100 pixels at C and none at D triggered the water flag. Cloud shadow may increase the contrast.",
        "1日の広域図で見落とした色差です。区域内の400 m四方の各100画素のうち、Cでは86画素、Dでは0画素が反応しました。雲影が色差を強めた可能性があります。"),links(a(root+"ata-north.csv",bi("Measurements","測定値")),
          a("survey-2026-07.html#ata-caldera_20260714_L9_112",bi("Four dates compared","4日分の比較"))))]
});

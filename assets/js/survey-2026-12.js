import { DB, bi, el, add, clear, onLang, loadCSV, renderChrome, showError } from "./common.js?v=20";

const root = DB + "validation/2026-12/";
const $ = id => document.getElementById(id);
const a = (href,label) => el("a",{href},label);
const p = (en,ja,cls="") => el("p",{class:cls},bi(en,ja));
const links = (...children) => el("div",{class:"links"},...children);
const labels = {
  owner:["Observer · discoloured water","裁定済みの変色水"], water:["Possible discoloured water","変色水候補"],
  coast:["Pale coastal water","沿岸の淡色域"], shoal:["Shallows or surf","浅瀬・砕波等"],
  negative:["No clear anomaly","明瞭な異常なし"], blocked:["Unreadable","判読困難"]
};
const layers = {
  A:["Standard","通常"], B:["Contrast","別階調"], C:["Diagnostics","精査"], D:["Before / after correction","補正前後"],
  wide:["Wider scene","広域"], detail:["10 m detail","10 m拡大"], flags:["Flagged pixels","検出位置"],
  compare:["Other dates","別日比較"], north:["North coast","北岸拡大"], shore:["Coastal detail","海岸の比較"],
  points:["Locations A–D","測定点A～D"], series:["10 m comparison","10 m比較"], locations:["Sample sites","測定位置"]
};
const readout = {none:["None","なし"],possible:["Possible","可能性あり"],strong:["Distinct","明瞭"],unusable:["Unreadable","判読困難"]};
const result = k => bi(...labels[k]);
const files = [
  ["candidates","75 observations and decisions","75件の判読と裁定"],["passes","5,303 passes","5,303通過の台帳"],
  ["areas","626 areas","626区域の集計"],["days","29 days","29日分の日別集計"],
  ["images","Images and checksums","画像と照合用ハッシュ"],["ata-north","Ata · reflectance samples","阿多の測定値"]
];
const areaURL = id => "area.html?id="+encodeURIComponent(id)+"#validation";
function overview(rows) {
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
      card("2 observer decisions","観測者の裁定　2件","Each applies only to the specified image.","裁定は指定された撮影日の画像に限ります。",
        [dated("isla-darwin_20261229_S2B_40"),dated("balintang_20261217_S2B_3")]),
      card("4 tentative observations","変色水候補　4件","Isla Darwin on 9 and 19 Dec, Ata Caldera on 1 and 21 Dec. Cause unknown.",
        "Isla Darwinの9・19日と阿多カルデラの1・21日。起源は未確定です。",
        [a("?result=water#records",bi("Compare candidates","候補を見る")),a("#ata-caldera_20261201_S2B_60",bi("Ata comparison","阿多の比較図"))]),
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

function evidence(r) {
  const image=el("img",{alt:r.name+" · "+r.time}), full=el("a",{},image);
  const layerBar=el("div",{class:"layers"}), legend=el("div",{class:"metric"});
  function show(view) {
    image.src=full.href=r.photos.get(view);
    image.alt=r.name+" · "+r.time+" · "+bi(...layers[view]);
    for (const b of layerBar.children) b.setAttribute("aria-pressed",String(b.value===view));
    legend.textContent = view==="flags" ? bi("Red · water colour, yellow · floating material, cyan · boundary. These are screening flags.",
      "赤は変色水候補、黄は浮遊物候補、水色線は監視区域です。いずれも一次検出の位置です。") :
      view==="points" ? bi("1 Dec above, 21 Dec below. The outline marks the northern boundary. C and D are inside, A and B outside.","上段が1日、下段が21日。水色線が北縁です。C・Dは区域内、A・Bは区域外です。"):
      bi("Open image at full size.","画像を選ぶと原寸で開きます。");
  }
  for (const [view] of r.photos) layerBar.append(el("button",{type:"button",value:view,onclick:()=>show(view)},bi(...layers[view])));
  show(["points","detail","A"].find(k=>r.photos.has(k)));
  const readings=["A","B","C"].filter(k=>r[k+"_match"]).map(k=>
    el("div",{class:"match"},bi(...layers[k])+" · "+bi(...readout[r[k+"_match"]])));
  return el("div",{class:"evidence"},
    el("div",{},full,layerBar,legend),
    el("div",{},el("h3",{},r.name+" · "+r.time.replace("T"," ")+" UTC"),
      r.final==="owner" && el("div",{class:"decision"},
        el("strong",{},bi("Observer decision · Discoloured water","観測者裁定 · 変色水として記録")),
        p("Volcanic origin unknown. The initial assessment was unresolved.","火山性は不明。裁定前は要確認でした。"),
        el("small",{},r.observer_jst+" JST")),
      !r.observer_jst && el("strong",{},result(r.final)),
      r.final==="water" && p("Cause unknown. No observer decision recorded.","起源不明。観測者による裁定はありません。","notice"),
      el("h4",{},bi("Image interpretation","画像の判読所見")), p(r.note_en,r.note_ja),
      r.photos.has("points") && el("div",{},p("The wide views on 1 December missed this feature. In 400 m squares inside the boundary, 86 of 100 pixels at C and none at D triggered the water flag. Cloud shadow may increase the contrast.",
        "1日の広域図で見落とした色差です。区域内の400 m四方の各100画素のうち、Cでは86画素、Dでは0画素が反応しました。雲影が色差を強めた可能性があります。"),a(root+"ata-north.csv",bi("Measurements","測定値"))),
      el("div",{class:"notice"},"Tier "+r.tier+" · "+r.sat+" · "+r.pixel_m+" m · "+r.level+" · "+bi("Visibility ","視認区分 ")+r.visibility),
      el("details",{},el("summary",{},bi("Codex readings and source products","Codexの各回の判読と衛星製品ID")),
        readings,r.products.split("|").map(k=>el("div",{class:"notice"},k))),
      links(a(areaURL(r.area_id),bi("Area record","区域ページ")),a("#"+r.pass_id,bi("Permalink","この観測へのリンク")),
        a("?area="+encodeURIComponent(r.area_id)+"#records",bi("All dates here","この区域の全候補")))));
}

function draw(data,areas,photos) {
  const names = new Map(areas.map(x=>[x.area_id,{...x,label:bi(x.name,x.name_ja)}]));
  const rows = data.map(r=>({...r,name:names.get(r.area_id).label,tier:names.get(r.area_id).tier,photos:photos.get(r.pass_id)}));
  overview(rows);
  const params=new URLSearchParams(location.search);
  const list=el("div",{id:"entries"}), status=el("div",{class:"notice","aria-live":"polite"});
  const summary=el("div",{id:"coverage"});
  function select(id,title,pairs) {
    const node=el("select",{id,"aria-label":title},el("option",{value:""},title),
      pairs.map(([value,text])=>el("option",{value},text)));
    node.value=params.get(id)||"";
    if (node.selectedIndex<0) node.value="";
    return node;
  }
  const area=select("area",bi("All areas","全区域"),
    [...names.values()].sort((a,b)=>Number(b.reviewed>0)-Number(a.reviewed>0)||a.label.localeCompare(b.label))
      .map(r=>[r.area_id,r.label+" ("+r.reviewed+")"]));
  const kind=select("result",bi("All outcomes","全所見"),Object.keys(labels).map(k=>[k,result(k)]));
  const sat=select("sat",bi("All satellites","全衛星"),[["S","Sentinel-2"],["L","Landsat"],["neg",bi("Landsat · initially negative","Landsat 初回陰性")]]);
  const level=select("level",bi("All levels","全検出レベル"),[["L2","L2"],["L3","L3"]]);
  const q=el("input",{id:"q",type:"search",placeholder:bi("Area, date, product","区域、日付、画像ID"),"aria-label":bi("Search","検索"),value:params.get("q")||""});
  const filters=[area,kind,sat,level,q];
  const reset=el("button",{type:"button",onclick:()=>{clearFilters();apply(true);}},bi("Reset","解除"));
  function clearFilters(){ for(const f of filters) f.value=""; }
  function entry(r) {
    const node=el("details",{id:r.pass_id,class:"entry"},el("summary",{},
      el("b",{},r.time.slice(0,10)),el("span",{},r.name),el("span",{},r.sat+" · "+r.level),
      el("b",{},result(r.final)),el("span",{},bi("View","画像"))));
    node.ontoggle=()=>{
      if(node.open && node.childElementCount===1)node.append(evidence(r));
    };
    return node;
  }
  function sync() {
    const url=new URL(location.href);
    url.hash="";
    for(const f of filters) {
      if(f.value)url.searchParams.set(f.id,f.value);
      else url.searchParams.delete(f.id);
    }
    history.replaceState(history.state,"",url);
  }
  function apply(changed) {
    if(changed) sync();
    const selected=names.get(area.value);
    clear(summary);
    if(selected) {
      const s=selected;
      const info=+s.passes ? bi(s.passes+" passes · "+s.visible+" A/B · "+s.reviewed+" candidates",
        s.passes+"通過 · 視認A・B "+s.visible+"件 · 一次候補"+s.reviewed+"件") :
        bi("No matching product in this catalogue","目録に該当製品なし");
      summary.append(el("div",{class:"survey-line"},el("b",{},s.label)," · "+info,
        a(areaURL(s.area_id),bi("Area record","区域ページ"))));
    }
    const term=q.value.trim().toLowerCase();
    const shown=rows.filter(r=>(!selected||selected.area_id===r.area_id)&&(!kind.value||kind.value===r.final)&&
      (!sat.value||(sat.value==="neg"?r.sat[0]==="L"&&r.A_match==="none":r.sat[0]===sat.value))&&
      (!level.value||r.level===level.value)&&(!term||[r.pass_id,r.products,r.time,r.name,r.note_en,r.note_ja].join(" ").toLowerCase().includes(term)));
    status.textContent=shown.length+" / "+rows.length+bi(" · Open a row for images and readings.","件　行を開くと画像と判読結果が表示されます。");
    add(clear(list),...shown.map(entry));
    if(!shown.length)list.append(p("No matching candidates.","該当する候補はありません。"));
  }
  add(clear($("records")),el("h2",{},bi("Reviewed observations","判読記録")),
    el("div",{class:"filters survey-ctrl"},filters,reset),summary,status,list);
  for(const input of filters)input.oninput=()=>apply(true);
  apply(false);
  function jump(){
    const key=location.hash.slice(1);
    if(rows.some(r=>r.pass_id===key)){
      if(!$(key)) {
        clearFilters();apply(false);
        const url=new URL(location.href);
        for(const f of filters)url.searchParams.delete(f.id);
        history.replaceState(history.state,"",url);
      }
      const node=$(key);
      if(node.childElementCount===1)node.append(evidence(rows.find(r=>r.pass_id===key)));
      node.open=true;
    }else if(!["records","files"].includes(key))return;
    $(key).scrollIntoView();
  }
  window.onhashchange=jump;
  jump();
}
async function start(){
  renderChrome("validation");
  const [rows,areas,images]=await Promise.all(["candidates","areas","images"].map(name=>loadCSV(root+name+".csv")));
  const photos=new Map(rows.map(r=>[r.pass_id,new Map()]));
  for (const f of images) photos.get(f.pass_id).set(f.view,f.url);
  draw(rows,areas,photos);
  onLang(()=>draw(rows,areas,photos));
}
start().catch(err=>showError($("intro"),err));

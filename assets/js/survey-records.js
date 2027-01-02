import { DB, bi, el, add, clear, onLang, loadCSV, renderChrome, showError } from "./common.js?v=20";

const $ = id => document.getElementById(id);
const a = (href,label) => el("a",{href},label);
const p = (en,ja,cls="") => el("p",{class:cls},bi(en,ja));
const links = (...children) => el("div",{class:"links"},...children);
const layers = {
  A:["Standard","通常"], B:["Contrast","別階調"], C:["Diagnostics","精査"], D:["Before / after correction","補正前後"],
  wide:["Wider scene","広域"], detail:["10 m detail","10 m拡大"], flags:["Flagged pixels","検出位置"],
  compare:["Other dates","別日比較"], north:["North coast","北岸拡大"], shore:["Coastal detail","海岸の比較"],
  points:["Locations A–D","測定点A～D"], series:["10 m comparison","10 m比較"], locations:["Sample sites","測定位置"],
  heat:["Thermal infrared","熱赤外"], comparison:["Other dates","別日比較"], diagnosis:["Closer look","追加精査"],
  reference:["Other month 1","別月の画像1"], reference2:["Other month 2","別月の画像2"],
  masks:["Six floating material flags","浮遊物の検出6件"],
  segments:["Streaks and reflectance","筋と反射率"],
  ql:["Original detection","公開時の検出図"],
  overlap:["Scene overlap","隣接シーン"], strand:["Pumice detail","軽石ラフト拡大"]
};
const readout = {none:["None","なし"],possible:["Possible","可能性あり"],strong:["Distinct","明瞭"],unusable:["Unreadable","判読困難"]};
const areaURL = id => "area.html?id="+encodeURIComponent(id)+"#validation";
export { $, a, p, links, areaURL };
export function mountSurvey({month,labels,overview,decision,extra,initialView,legendFor,revision="",reader="Codex"}) {
  const root=DB+"validation/"+month+"/";
  const result=k=>bi(...labels[k]);

  function evidence(r) {
    const image=el("img",{alt:r.name+" · "+r.time}), full=el("a",{},image);
    const layerBar=el("div",{class:"layers"}), legend=el("div",{class:"metric"});
    function show(view) {
      image.src=full.href=r.photos.get(view);
      image.alt=r.name+" · "+r.time+" · "+bi(...layers[view]);
      for (const b of layerBar.children) b.setAttribute("aria-pressed",String(b.value===view));
      legend.textContent = view==="flags" ? bi("Red · water colour, yellow · floating material, cyan · boundary. These are screening flags.",
        "赤は変色水候補、黄は浮遊物候補、水色線は監視区域です。いずれも一次検出の位置です。") :
        legendFor(view,r.photos.get(view)) || bi("Open image at full size.","画像を選ぶと原寸で開きます。");
    }
    for (const [view] of r.photos) layerBar.append(el("button",{type:"button",value:view,onclick:()=>show(view)},bi(...layers[view])));
    show(initialView(r));
    const readings=["A","B","C"].filter(k=>r[k+"_match"]).map(k=>
      el("div",{class:"match"},bi(...layers[k])+" · "+bi(...readout[r[k+"_match"]])));
    return el("div",{class:"evidence"},
      el("div",{},full,layerBar,legend),
      el("div",{},el("h3",{},r.name+" · "+r.time.replace("T"," ")+" UTC"),
        r.observer_jst ? decision(r) : el("strong",{},result(r.final)),
        el("h4",{},r.observer_jst ? bi("Image interpretation before adjudication","裁定前の判読所見") : bi("Image interpretation","画像の判読所見")), p(r.note_en,r.note_ja),
        extra(r,root),
        el("div",{class:"notice"},"Tier "+r.tier+" · "+r.sat+" · "+r.pixel_m+" m · "+r.level+" · "+bi("Visibility ","視認区分 ")+r.visibility),
        el("details",{},el("summary",{},bi(reader+" readings and source products",reader+"の各回の判読と衛星製品ID")),
          readings,[r.products,r.toa_products].filter(Boolean).join("|").split("|").map(k=>el("div",{class:"notice"},k))),
        links(a(areaURL(r.area_id),bi("Area record","区域ページ")),a("#"+r.pass_id,bi("Permalink","この観測へのリンク")),
          a("?area="+encodeURIComponent(r.area_id)+"#records",bi("All dates here","この区域の全候補")))));
  }

  function draw(data,areas,photos) {
    const names = new Map(areas.map(x=>[x.area_id,{...x,label:bi(x.name,x.name_ja)}]));
    const rows = data.map(r=>({...r,name:names.get(r.area_id).label,tier:names.get(r.area_id).tier,photos:photos.get(r.pass_id)}));
    overview(rows,root);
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
        (!level.value||r.level===level.value)&&(!term||[r.pass_id,r.products,r.toa_products||"",r.time,r.name,r.ledger_id||"",r.source_area||"",r.note_en,r.note_ja,r.observer_decision||"",r.observer_note_en||"",r.observer_note_ja||"",...labels[r.final]].join(" ").toLowerCase().includes(term)));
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
    const [rows,areas,images]=await Promise.all(["candidates","areas","images"].map(name=>loadCSV(root+name+".csv"+(name==="candidates"?revision:""))));
    const photos=new Map(rows.map(r=>[r.pass_id,new Map()]));
    for (const f of images) photos.get(f.pass_id).set(f.view,f.url);
    draw(rows,areas,photos);
    onLang(()=>draw(rows,areas,photos));
  }
  start().catch(err=>showError($("intro"),err));
}

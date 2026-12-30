import { CLASSES, bi, classLabel, el, clear } from "./common.js?v=20";

export const $ = id => document.getElementById(id);
export const query = new URLSearchParams(location.search);

// Update only owned parameters, retaining language, other parameters and fragment.
export function remember(entries) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(entries)) {
    if (value === null || value === undefined || value === "") url.searchParams.delete(key);
    else url.searchParams.set(key, value);
  }
  if (url.href !== location.href) history.replaceState(history.state, "", url);
}
export function fromQuery(key, values, defaults) {
  const keys = query.get(key)?.split(",");
  return new Set(keys ? values.filter(c => keys.includes(c)) : defaults);
}
export function encoded(set, defaults) {
  return defaults.length === set.size && defaults.every(c => set.has(c)) ? null : [...set].join(",") || "none";
}
export function wireFilters(reset) {
  const toggle = () => {
    $("advanced").hidden = !$("advanced").hidden;
    $("more").setAttribute("aria-expanded", String(!$("advanced").hidden));
  };
  $("more").onclick = toggle;
  $("reset").onclick = reset;
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !$("advanced").hidden) { toggle(); $("more").focus(); }
  });
}
export function filterCount(n, changed) {
  $("extra").hidden = !n;
  $("extra").textContent = n;
  $("reset").disabled = !changed;
}
export function choices(id, keys, selected, redraw, label = classLabel) {
  const box = $(id);
  const selectedKey = box.contains(document.activeElement) ? document.activeElement.value : "";
  clear(box);
  for (const key of keys) {
    const input = el("input", { type:"checkbox", value:key, checked:selected.has(key), onchange:() => {
      if (input.checked) selected.add(key); else selected.delete(key);
      redraw();
    }});
    box.append(el("label", {}, input,
      CLASSES.includes(key) ? el("i", {class:"dot " + key}) : null, label(key)));
    if (key === selectedKey) input.focus({preventScroll:true});
  }
}
export function classChoices(set, redraw) {
  choices("classes", CLASSES, set, redraw);
  const all = set.size === CLASSES.length;
  $("toggle-all").textContent = all ? bi("Clear all", "すべて外す") : bi("Select all", "すべて選択");
  $("toggle-all").onclick = () => {
    set.clear();
    if (!all) CLASSES.forEach(c => set.add(c));
    redraw();
  };
}

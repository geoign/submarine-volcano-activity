// Published on 30 December 2026. A separate inventory, never an episode source.
import { bi, el } from "./common.js?v=20";

export const folder = "db/validation/four/";
export const areas = {
  "hunga-se": {
    name: ["Hunga SE", "Hunga SE"], start: 1978, passes: 1185, reviewed: 13, added: 1,
    example: "hunga-se_20210805_S2A_86", date: "2021-08-05",
    finding: ["One isolated offshore patch of uncertain origin in an earlier alert. Three passes show broader colour fronts.",
      "既存候補のうち沖合の局所変色が1件。起源は不明です。別の3件は広域の海色変化です。"]
  },
  niuatahi: {
    name: ["Niuatahi", "Niuatahi"], start: 1977, passes: 1225, reviewed: 48, added: 42,
    example: "niuatahi_20250501_S2B_86", date: "2025-05-01",
    finding: ["The observer identified sunlit haze on 1 May 2025. After this decision, 40 negatives and 8 unreadable views.",
      "2025年5月1日の斑は観測者が日光を浴びたもやと判定。裁定後は陰性40件、判読困難8件です。"]
  },
  moekeshiwan: {
    name: ["Moekeshiwan", "萌消湾"], start: 1972, passes: 3303, reviewed: 56, added: 13,
    example: "moekeshiwan_19961022_L5M_105", date: "1996-10-22",
    finding: ["12 coastal features include two newly identified bright bands in 1996 and 1998. The MSS images cannot establish their colour.",
      "湾内・沿岸の所見12件。1996年と1998年の明るい帯を追加しました。MSSでは実際の色はわかりません。"]
  },
  kyurokujima: {
    name: ["Kyurokujima", "久六島"], start: 1972, passes: 4694, reviewed: 32, added: 27,
    example: "kyurokujima_20140630_L8_109", date: "2014-06-30",
    finding: ["Four bands near the reef. The 2014 and 2018 bands lie in a similar position to those in August 2026.",
      "岩礁付近の帯が4件。2014年と2018年にも2026年8月と近い位置に見られます。"]
  }
};

export function reviewCard(id) {
  const a = areas[id];
  const href = "retrospective.html?area=" + id + "#records";
  return el("div", {class:"card"},
    el("h3", {}, el("a", {href}, bi(...a.name)), " · " + a.start + "–2026"),
    el("p", {class:"notice"}, bi(a.passes.toLocaleString("en") + " passes · " + a.reviewed + " reviewed (" + a.added + " new)",
      a.passes.toLocaleString("en") + "通過 · 判読" + a.reviewed + "件（新規" + a.added + "件）")),
    el("p", {class:"summary"}, bi(...a.finding)),
    el("a", {href:"retrospective.html#" + a.example}, a.date + " · " +
      (id === "niuatahi" ? bi("Observer decision", "観測者の裁定") : bi("View observation", "判読図"))), " ",
    el("a", {href}, bi("All " + a.reviewed + " records", "全" + a.reviewed + "件を見る")));
}

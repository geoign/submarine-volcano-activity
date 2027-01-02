"""Integrity of the January, February and March 2026 surveys."""
import csv
import re
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
EXPECTED = {"2026-01": {"passes": 6295,
             "levels": {"L0": 3152, "L1": 2731, "L2": 25, "L3": 14, "LQ": 373},
             "ledger": 6291,
             "lag": 81,
             "areas": 543,
             "days": 31,
             "visible": 535,
             "candidates": 39,
             "candidate_areas": 30,
             "reasons": {"dw": 34, "dw+fl": 1, "fl": 4},
             "final": {"blocked": 3, "coast": 11, "negative": 17, "shoal": 8},
             "landsat": 23,
             "negative_a": 10,
             "pixels": {"20.0": 11, "30.0": 23, "40.0": 5},
             "opinions": 2,
             "images": 166,
             "views": 175,
             "changed": {"new-hebrides-arc-17-16s_20260124_S2B_58": ["coast", "shoal"],
                         "avos-rocks_20260122_L9_101": ["shoal", "negative"],
                         "fid-433_20260121_L9_069": ["water", "shoal"],
                         "tonga-arc-16-96s_20260121_L9_069": ["water", "shoal"],
                         "tafahi_20260121_L9_069": ["coast", "shoal"],
                         "fid-632_20260121_L8_102": ["water", "negative"],
                         "north-kawio_20260119_L9_112": ["water", "coast"],
                         "tuhua-mayor-island_20260109_L8_073": ["water", "coast"],
                         "tonga-arc-16-54s_20260103_S2B_43": ["negative", "blocked"],
                         "fid-161_20260103_S2B_31": ["negative", "blocked"],
                         "kulo-lasi_20260102_L8_072": ["negative", "blocked"],
                         "new-hebrides-arc-17-16s_20260101_L8_081": ["negative", "shoal"]}},
 "2026-02": {"passes": 5386,
             "levels": {"L0": 2873, "L1": 2186, "L2": 27, "L3": 9, "LQ": 291},
             "ledger": 5382,
             "lag": 76,
             "areas": 544,
             "days": 28,
             "visible": 517,
             "candidates": 36,
             "candidate_areas": 28,
             "reasons": {"dw": 32, "fl": 4},
             "final": {"blocked": 6, "coast": 6, "mats": 2, "negative": 14, "shoal": 8},
             "landsat": 21,
             "negative_a": 8,
             "pixels": {"20.0": 10, "30.0": 21, "40.0": 5},
             "opinions": 2,
             "images": 153,
             "views": 157,
             "changed": {"new-hebrides-arc-17-16s_20260218_S2C_58": ["coast", "shoal"],
                         "new-hebrides-arc-17-16s_20260213_S2B_58": ["coast", "shoal"],
                         "fid-60_20260213_L9_070": ["water", "mats"],
                         "fid-456_20260213_L9_070": ["water", "shoal"],
                         "tafahi_20260212_S2B_43": ["coast", "shoal"]}},
 "2026-03": {"passes": 5849,
             "levels": {"L0": 2963, "L1": 2567, "L2": 35, "L3": 13, "LQ": 271},
             "ledger": 5845,
             "lag": 81,
             "areas": 544,
             "days": 31,
             "visible": 530,
             "candidates": 48,
             "candidate_areas": 42,
             "reasons": {"dw": 42, "dw+fl": 1, "fl": 2, "sc": 3},
             "final": {"blocked": 3, "coast": 8, "negative": 33, "shoal": 4},
             "landsat": 31,
             "negative_a": 20,
             "pixels": {"20.0": 13, "30.0": 31, "40.0": 4},
             "opinions": 3,
             "images": 200,
             "views": 203,
             "changed": {"bridgeman-island_20260328_S2B_95": ["water", "coast"],
                         "nishi-torishima-knolls-daiyon-daigo_20260314_L9_106": ["negative", "blocked"],
                         "toku_20260304_S2B_43": ["coast", "shoal"]}}}
pytestmark = pytest.mark.parametrize("month", EXPECTED)


def rows(month, name):
    with (ROOT / "db" / "validation" / month / (name + ".csv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def test_coverage_and_provenance(month):
    want, passes = EXPECTED[month], rows(month, "passes")
    assert len(passes) == len({x["pass_id"] for x in passes}) == want["passes"]
    assert Counter(x["level"] for x in passes) == want["levels"]
    assert Counter(x["screening"] for x in passes) == dict(ledger=want["ledger"], fixed=4)
    areas, days = defaultdict(list), defaultdict(list)
    ledger = set()
    for r in passes:
        z, t = r["area_id"], r["time"]
        assert t.startswith(month + "-") and r["products"]
        assert r["pass_id"] == "_".join((z, t[:10].replace("-", ""), r["sat"], r["orbit"]))
        assert bool(r["final"]) == (r["level"] in {"L2", "L3"})
        if r["screening"] == "ledger":
            assert r["ledger_id"] and r["ledger_id"] not in ledger
            ledger.add(r["ledger_id"])
            delta = datetime.fromisoformat(t) - datetime.fromisoformat(r["ledger_time"])
            assert abs(delta.total_seconds()) <= want["lag"]
        else:
            assert not r["ledger_id"] and r["sat"] in {"L8", "L9"}
        areas[z].append(r)
        days[t[:10]].append(r)
    assert len(areas) == want["areas"] and len(rows(month, "areas")) == 626
    assert len(days) == len(rows(month, "days")) == want["days"]
    assert sum(int(r["visible"]) > 0 for r in rows(month, "areas")) == want["visible"]
    for table, field, groups in (("areas", "area_id", areas), ("days", "day", days)):
        assert set(groups) <= {r[field] for r in rows(month, table)}
        for row in rows(month, table):
            sub = groups[row[field]]
            levels = Counter(r["level"] for r in sub)
            assert len(sub) == int(row["passes"]) == int(row["ledger"]) + int(row["fixed"])
            assert all(levels[k] == int(row[k]) for k in ("L0", "LQ", "L1", "L2", "L3"))
            assert int(row["visible"]) == sum(r["visibility"] in {"A", "B"} for r in sub)
            assert int(row["reviewed"]) == levels["L2"] + levels["L3"]
            assert int(row["observer"]) == int(row["pumice"]) == 0
            assert int(row["floating"]) == sum(r["final"] == "mats" for r in sub)
            assert int(row["unreadable"]) == sum(r["final"] == "blocked" for r in sub)


def test_review_scope(month):
    want, candidates = EXPECTED[month], rows(month, "candidates")
    flagged = {r["pass_id"]: r for r in rows(month, "passes") if r["final"]}
    assert set(flagged) == {x["pass_id"] for x in candidates}
    assert len(flagged) == len(candidates) == want["candidates"]
    assert len({x["area_id"] for x in candidates}) == want["candidate_areas"]
    assert Counter(x["reason"] for x in candidates) == want["reasons"]
    assert Counter(x["final"] for x in candidates) == want["final"]
    for x in candidates:
        ref = flagged[x["pass_id"]]
        assert all(ref[k] == x[k] for k in ref.keys() & x.keys())
        assert x["note_en"] and x["note_ja"] and x["toa_products"]
        assert all(x[k + "_match"] in {"none", "possible", "strong", "unusable"} for k in "ABC")
        assert all((x[k + "_match"] == "unusable") == (x[k + "_visibility"] == "blocked") for k in "ABC")
        assert not x["observer_jst"] and not x["observer_decision"]
        assert x["volcanic_origin"] == ("unknown" if x["final"] in {"water", "mats"} else "")
        assert x["landsat_rechecked"] == ("1" if x["sat"].startswith("L") else "")
    landsat = [r for r in candidates if r["sat"].startswith("L")]
    assert len(landsat) == want["landsat"]
    assert sum(r["A_match"] == "none" for r in landsat) == want["negative_a"]
    assert Counter(r["pixel_m"] for r in candidates) == want["pixels"]
    assert sum(bool(r["opinion"]) for r in candidates) == want["opinions"]
    changed = {r["pass_id"]: [r["review"], r["final"]] for r in candidates if r["review"] != r["final"]}
    assert changed == want["changed"]


def test_image_associations(month):
    want, manifest, hashes, figures = EXPECTED[month], defaultdict(list), {}, {}
    base = r"https://gis\.ikgm\.net/submvolc/fig/survey-" + month.replace("-", "") + r"-v1/[\w-]+/[\w-]+\.(jpg|png)"
    for r in rows(month, "images"):
        url, view, key = r["url"], r["view"], r["pass_id"]
        assert re.fullmatch(base, url)
        assert re.fullmatch("[0-9a-f]{64}", r["sha256"]) and int(r["bytes"]) > 0
        assert hashes.setdefault(url, r["sha256"]) == r["sha256"]
        if view in {"A", "B", "C", "D"}:
            assert url.endswith("/" + view + "/" + key + ".jpg")
        elif view == "reference":
            assert url.endswith("/reference/" + r["compare_ids"] + ".jpg")
            assert r["compare_ids"].split("_")[0] == key.split("_")[0]
        else:
            assert view == "comparison" and url.endswith(".png") and key.split("_")[0] in r["compare_ids"]
            figures.setdefault(url.rsplit("/", 1)[1], set()).add(key)
        manifest[key].append(view)
    assert len(hashes) == want["images"] and sum(map(len, manifest.values())) == want["views"]
    assert all({"A", "B", "C", "D"} <= set(v) and len(set(v)) == len(v) for v in manifest.values())
    assert dict(manifest) == {x["pass_id"]: x["views"].split("|") for x in rows(month, "candidates")}
    assert figures == {
        "2026-01": {"northern-tonga-tops.png": {"fid-433_20260121_L9_069", "tonga-arc-16-96s_20260121_L9_069"}},
        "2026-02": {"northern-tonga-tops.png": {"fid-456_20260213_L9_070"}, "lau-filaments.png": {"fid-60_20260213_L9_070"}},
        "2026-03": {"bridgeman.png": {"bridgeman-island_20260328_S2B_95"}},
    }[month]


def test_page(month):
    page = (ROOT / f"survey-{month}.html").read_text(encoding="utf-8")
    script = (ROOT / "assets" / "js" / f"survey-{month}.js").read_text(encoding="utf-8")
    assert f"assets/js/survey-{month}.js" in page and f"db/validation/{month}/candidates.csv" in page
    known = {m: {x["pass_id"] for x in rows(m, "candidates")} for m in EXPECTED}
    for target, key in re.findall(r'a\("(?:survey-(2026-\d\d)\.html)?#([\w-]+_\d{8}_[\w]+)"', script):
        assert key in known[target or month]

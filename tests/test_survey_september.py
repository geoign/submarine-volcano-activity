"""Integrity of the September survey and the floating material recheck."""
import csv
import re
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

BASE = Path(__file__).resolve().parents[1] / "db" / "validation" / "2026-09"
FID = "fid-676_20260906_L9_001"
GAROVE = "garove-island_20260919_S2B_16"


def rows(name):
    with (BASE / (name + ".csv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def test_coverage_and_provenance():
    passes = rows("passes")
    assert len(passes) == len({x["pass_id"] for x in passes}) == 6194
    assert Counter(x["level"] for x in passes) == dict(L0=2665, LQ=351, L1=3111, L2=51, L3=16)
    assert Counter(x["screening"] for x in passes) == dict(ledger=6190, fixed=4)
    areas, days = defaultdict(list), defaultdict(list)
    ledger = set()
    for r in passes:
        z, t = r["area_id"], r["time"]
        assert t.startswith("2026-09-") and r["products"]
        assert r["pass_id"] == "_".join((z, t[:10].replace("-", ""), r["sat"], r["orbit"]))
        assert bool(r["final"]) == (r["level"] in {"L2", "L3"})
        if r["screening"] == "ledger":
            assert r["ledger_id"] and r["ledger_id"] not in ledger
            ledger.add(r["ledger_id"])
            delta = datetime.fromisoformat(t) - datetime.fromisoformat(r["ledger_time"])
            assert abs(delta.total_seconds()) <= 82
        else:
            assert not r["ledger_id"] and r["sat"] in {"L8", "L9"}
        areas[z].append(r)
        days[t[:10]].append(r)
    assert len(areas) == 544 and len(rows("areas")) == 626
    assert len(days) == len(rows("days")) == 30
    assert sum(int(r["visible"]) > 0 for r in rows("areas")) == 521
    for table, field, groups in (("areas", "area_id", areas), ("days", "day", days)):
        assert set(groups) <= {r[field] for r in rows(table)}
        for row in rows(table):
            sub = groups[row[field]]
            levels = Counter(r["level"] for r in sub)
            assert len(sub) == int(row["passes"]) == int(row["ledger"]) + int(row["fixed"])
            assert all(levels[k] == int(row[k]) for k in ("L0", "LQ", "L1", "L2", "L3"))
            assert int(row["visible"]) == sum(r["visibility"] in {"A", "B"} for r in sub)
            assert int(row["reviewed"]) == levels["L2"] + levels["L3"]
            assert int(row["observer"]) == 0
            assert int(row["floating"]) == sum(r["final"] == "mats" for r in sub)
            assert int(row["unreadable"]) == sum(r["final"] == "blocked" for r in sub)


def test_review_scope():
    flagged = {r["pass_id"]: r for r in rows("passes") if r["final"]}
    candidates = rows("candidates")
    assert set(flagged) == {x["pass_id"] for x in candidates}
    assert len(flagged) == len(candidates) == 67
    assert Counter(x["reading_set"] for x in candidates) == dict(reuse=32, existing=35)
    for x in candidates:
        ref = flagged[x["pass_id"]]
        assert all(ref[k] == x[k] for k in ref.keys() & x.keys())
        assert x["note_en"] and x["note_ja"] and x["A_match"] and x["B_match"]
        assert not x["observer_jst"] and not x["observer_decision"]
        if x["pass_id"] != FID:
            assert x["review"] == x["final"] and not x["volcanic_origin"]
            assert not x["observer_note_ja"] and not x["observer_note_en"]
    assert Counter(r["final"] for r in candidates) == dict(negative=36, shoal=21, coast=2, mats=1, blocked=7)
    assert sum(bool(r["opinion"]) for r in candidates) == 4
    landsat = [r for r in candidates if r["sat"].startswith("L")]
    assert len(landsat) == 41 and sum(r["A_match"] == "none" for r in landsat) == 30
    assert all(r["C_match"] and r["landsat_rechecked"] == "1" for r in landsat)
    assert Counter(r["pixel_m"] for r in candidates) == {"20": 20, "30": 41, "40": 6}


def test_streaks_and_recheck():
    lookup = {r["pass_id"]: r for r in rows("candidates")}
    result = lookup[FID]
    assert result["final"] == "mats" and result["review"] == "negative"
    assert result["observer_note_ja"] and result["observer_note_en"]
    assert result["volcanic_origin"] == "unknown" and result["A_match"] == "none"
    assert float(result["fl_km2"]) == 0 and float(result["dw_km2"]) == 1.031
    assert {r["pass_id"] for r in rows("samples") + rows("sensitivity")} == {FID}
    assert [int(r["inside"]) for r in rows("samples")] == [11, 0]
    assert [int(r["inside_after_qa"]) for r in rows("sensitivity")] == [10, 10, 8, 7]
    rec = {r["pass_id"]: r for r in rows("diagnostics")}
    assert len(rec) == 35 and set(rec) == {k for k, r in lookup.items() if r["reading_set"] == "existing"}
    assert rec[GAROVE]["ledger_hot_pixels"] == rec[GAROVE]["repeat_hot_pixels"] == "2"


def test_image_associations():
    manifest, hashes = defaultdict(list), {}
    for r in rows("images"):
        url, view, key = r["url"], r["view"], r["pass_id"]
        assert re.fullmatch(r"https://gis\.ikgm\.net/submvolc/fig/survey-202609-v1/[\w-]+/[\w-]+\.jpg", url)
        assert re.fullmatch("[0-9a-f]{64}", r["sha256"]) and int(r["bytes"]) > 0
        assert hashes.setdefault(url, r["sha256"]) == r["sha256"]
        if view in {"A", "B", "C", "D", "heat", "flags"}:
            assert url.endswith("/" + view + "/" + key + ".jpg")
        if view == "comparison":
            assert key in r["compare_ids"].split("|")
        manifest[key].append(view)
    assert len(hashes) == 322 and sum(map(len, manifest.values())) == 342
    assert {"segments", "D", "diagnosis"} <= set(manifest[FID])
    assert dict(manifest) == {x["pass_id"]: x["views"].split("|") for x in rows("candidates")}

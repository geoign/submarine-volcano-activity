"""Integrity of the June survey."""
import csv
import re
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

BASE = Path(__file__).resolve().parents[1] / "db" / "validation" / "2026-06"
RAFTS = {"fid-568_20260604_S2B_59", "fid-568_20260609_S2C_59"}


def rows(name):
    with (BASE / (name + ".csv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def test_coverage_and_provenance():
    passes = rows("passes")
    assert len(passes) == len({x["pass_id"] for x in passes}) == 6038
    assert Counter(x["level"] for x in passes) == dict(L0=3344, LQ=134, L1=2520, L2=28, L3=12)
    assert Counter(x["screening"] for x in passes) == dict(ledger=6023, fixed=15)
    areas, days = defaultdict(list), defaultdict(list)
    ledger = set()
    for r in passes:
        z, t = r["area_id"], r["time"]
        assert t.startswith("2026-06-") and r["products"]
        assert r["pass_id"] == "_".join((z, t[:10].replace("-", ""), r["sat"], r["orbit"]))
        assert bool(r["final"]) == (r["level"] in {"L2", "L3"})
        if r["screening"] == "ledger":
            assert r["ledger_id"] and r["ledger_id"] not in ledger
            ledger.add(r["ledger_id"])
            delta = datetime.fromisoformat(t) - datetime.fromisoformat(r["ledger_time"])
            assert abs(delta.total_seconds()) <= 83
        else:
            assert not r["ledger_id"] and r["sat"] in {"L8", "L9", "S2B"}
        areas[z].append(r)
        days[t[:10]].append(r)
    assert len(areas) == 529 and len(rows("areas")) == 626
    assert len(days) == len(rows("days")) == 30
    assert sum(int(r["visible"]) > 0 for r in rows("areas")) == 484
    for table, field, groups in (("areas", "area_id", areas), ("days", "day", days)):
        assert set(groups) <= {r[field] for r in rows(table)}
        for row in rows(table):
            sub = groups[row[field]]
            levels = Counter(r["level"] for r in sub)
            assert len(sub) == int(row["passes"]) == int(row["ledger"]) + int(row["fixed"])
            assert all(levels[k] == int(row[k]) for k in ("L0", "LQ", "L1", "L2", "L3"))
            assert int(row["visible"]) == sum(r["visibility"] in {"A", "B"} for r in sub)
            assert int(row["reviewed"]) == levels["L2"] + levels["L3"]
            assert int(row["observer"]) == int(row["pumice"]) == sum(r["final"] == "owner" for r in sub)
            assert int(row["floating"]) == sum(r["final"] == "mats" for r in sub)
            assert int(row["unreadable"]) == sum(r["final"] == "blocked" for r in sub)


def test_review_scope():
    flagged = {r["pass_id"]: r for r in rows("passes") if r["final"]}
    candidates = rows("candidates")
    assert set(flagged) == {x["pass_id"] for x in candidates}
    assert len(flagged) == len(candidates) == 40
    assert len({x["area_id"] for x in candidates}) == 33
    assert Counter(x["reason"] for x in candidates) == {"dw": 31, "fl": 6, "dw+th": 1, "sc": 2}
    assert Counter(x["final"] for x in candidates) == dict(negative=21, shoal=4, coast=10, blocked=3, owner=2)
    for x in candidates:
        ref = flagged[x["pass_id"]]
        assert all(ref[k] == x[k] for k in ref.keys() & x.keys())
        assert x["note_en"] and x["note_ja"] and x["toa_products"]
        assert all(x[k + "_match"] in {"none", "possible", "strong", "unusable"} for k in "ABC")
        assert all((x[k + "_match"] == "unusable") == (x[k + "_visibility"] == "blocked") for k in "ABC")
        decided = x["pass_id"] in RAFTS
        for k in ("observer_jst", "observer_decision", "observer_note_en", "observer_note_ja",
                  "volcanic_origin", "source_area", "eruption_group"):
            assert bool(x[k]) == decided
    landsat = [r for r in candidates if r["sat"].startswith("L")]
    negative = [r for r in landsat if r["A_match"] == "none"]
    assert len(landsat) == 21 and len(negative) == 10
    assert all(r["landsat_rechecked"] == ("1" if r in landsat else "") for r in candidates)
    assert Counter(r["final"] for r in negative) == dict(negative=10)
    assert Counter(r["pixel_m"] for r in candidates) == {"20.0": 14, "30.0": 21, "40.0": 5}
    changed = {r["pass_id"]: (r["review"], r["final"]) for r in candidates if r["review"] != r["final"]}
    assert changed == {"liancourt-rocks-takeshima-dokdo_20260627_L8_113": ("coast", "negative"), "fid-676_20260610_L8_001": ("mats", "negative"), "moutohora-island_20260603_S2C_129": ("water", "coast"), "moutohora-island_20260603_L9_072": ("water", "coast"), **{k: ("mats", "owner") for k in RAFTS}}


def test_defective_product():
    excluded = [r for r in rows("passes") if r["exclusion"]]
    assert len(excluded) == 11
    for r in excluded:
        assert r["exclusion"] == "product" and r["level"] == "LQ" and r["screening"] == "fixed"
        assert r["time"].startswith("2026-06-12T01:2") and r["sat"] == "S2B"
        assert r["products"].endswith(("_T54SUA", "_T54SUB")) and not r["dw_km2"]


def test_observer_decision():
    rafts = {r["pass_id"]: r for r in rows("candidates") if r["final"] == "owner"}
    assert set(rafts) == RAFTS
    for r in rafts.values():
        assert r["observer_jst"] == "2027-01-02" and r["observer_decision"] == "pumice"
        assert r["volcanic_origin"] == "known_eruption" and r["source_area"] == "titan-ridge"
        assert r["eruption_group"] == "titan-ridge-202605"
    figure = [r for r in rows("images") if r["view"] == "wide"]
    assert {r["pass_id"] for r in figure} == RAFTS and len({r["url"] for r in figure}) == 1


def test_image_associations():
    manifest, hashes = defaultdict(list), {}
    for r in rows("images"):
        url, view, key = r["url"], r["view"], r["pass_id"]
        assert re.fullmatch(r"https://gis\.ikgm\.net/submvolc/fig/survey-202606-v1/[\w-]+/[\w-]+\.(jpg|png)", url)
        assert re.fullmatch("[0-9a-f]{64}", r["sha256"]) and int(r["bytes"]) > 0
        assert hashes.setdefault(url, r["sha256"]) == r["sha256"]
        if view in {"A", "B", "C", "D"}:
            assert url.endswith("/" + view + "/" + key + ".jpg")
        elif view in {"reference", "reference2"}:
            assert url.endswith("/reference/" + r["compare_ids"] + ".jpg")
        else:
            assert view in ["comparison", "wide"] and url.endswith(".png")
        manifest[key].append(view)
    assert len(hashes) == 167 and sum(map(len, manifest.values())) == 169
    assert all({"A", "B", "C", "D"} <= set(v) and len(set(v)) == len(v) for v in manifest.values())
    assert dict(manifest) == {x["pass_id"]: x["views"].split("|") for x in rows("candidates")}

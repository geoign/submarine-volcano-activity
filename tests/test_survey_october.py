"""Integrity of the October survey and its observation-specific decisions."""
import csv
import re
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

BASE = Path(__file__).resolve().parents[1] / "db" / "validation" / "2026-10"
ISLAND = "moutohora-island_20261016_S2B_129"
SENKAKU = "senkaku-islands_20261030_L9_116"
GAROVE = "garove-island_20261006_S2A_16"


def rows(name):
    with (BASE / (name + ".csv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def test_coverage_and_provenance():
    passes = rows("passes")
    assert len(passes) == len({x["pass_id"] for x in passes}) == 6581
    assert Counter(x["level"] for x in passes) == dict(L0=2439, LQ=433, L1=3652, L2=43, L3=14)
    assert Counter(x["screening"] for x in passes) == dict(ledger=6578, fixed=3)
    areas, days = defaultdict(list), defaultdict(list)
    ledger = set()
    for r in passes:
        z, t = r["area_id"], r["time"]
        assert t.startswith("2026-10-") and r["products"]
        assert r["pass_id"] == "_".join((z, t[:10].replace("-", ""), r["sat"], r["orbit"]))
        assert bool(r["final"]) == (r["level"] in {"L2", "L3"})
        if r["screening"] == "ledger":
            assert r["ledger_id"] and r["ledger_id"] not in ledger
            ledger.add(r["ledger_id"])
            delta = datetime.fromisoformat(t) - datetime.fromisoformat(r["ledger_time"])
            assert abs(delta.total_seconds()) <= 77
        else:
            assert not r["ledger_id"] and r["sat"] in {"L8", "L9"}
        areas[z].append(r)
        days[t[:10]].append(r)
    assert len(areas) == 544 and len(rows("areas")) == 626
    assert len(days) == len(rows("days")) == 31
    assert sum(int(r["visible"]) > 0 for r in rows("areas")) == 523
    for table, field, groups in (("areas", "area_id", areas), ("days", "day", days)):
        assert set(groups) <= {r[field] for r in rows(table)}
        for row in rows(table):
            sub = groups[row[field]]
            levels = Counter(r["level"] for r in sub)
            assert len(sub) == int(row["passes"]) == int(row["ledger"]) + int(row["fixed"])
            assert all(levels[k] == int(row[k]) for k in ("L0", "LQ", "L1", "L2", "L3"))
            assert int(row["visible"]) == sum(r["visibility"] in {"A", "B"} for r in sub)
            assert int(row["reviewed"]) == levels["L2"] + levels["L3"]
            assert int(row["observer"]) == sum(r["pass_id"] in {ISLAND, SENKAKU} for r in sub)
            assert int(row["water_unknown"]) == sum(r["final"] == "owner" for r in sub)
            assert int(row["runoff"]) == sum(r["final"] == "runoff" for r in sub)


def test_review_scope():
    flagged = {r["pass_id"]: r for r in rows("passes") if r["final"]}
    candidates = rows("candidates")
    assert set(flagged) == {x["pass_id"] for x in candidates}
    assert len(flagged) == len(candidates) == 57
    assert Counter(x["reading_set"] for x in candidates) == dict(reuse=36, existing=21)
    for x in candidates:
        ref = flagged[x["pass_id"]]
        assert all(ref[k] == x[k] for k in ref.keys() & x.keys())
        assert x["note_en"] and x["note_ja"] and x["A_match"] and x["B_match"]
        assert bool(x["observer_jst"]) == bool(x["observer_decision"]) == (x["pass_id"] in {ISLAND, SENKAKU})
        if not x["observer_jst"]:
            assert x["review"] == x["final"] and not x["volcanic_origin"]
    landsat = [r for r in candidates if r["sat"].startswith("L")]
    assert len(landsat) == 36 and sum(r["A_match"] == "none" for r in landsat) == 27
    assert all(r["C_match"] and r["landsat_rechecked"] == "1" for r in landsat)
    assert Counter(r["pixel_m"] for r in candidates) == {"20": 18, "30": 36, "40": 3}


def test_observer_decisions():
    obs = {r["pass_id"]: r for r in rows("candidates") if r["observer_jst"]}
    assert set(obs) == {ISLAND, SENKAKU}
    island, senkaku = obs[ISLAND], obs[SENKAKU]
    assert island["review"] == "water" and island["final"] == "runoff"
    assert island["observer_jst"] == "2026-12-31"
    assert island["observer_decision"] == "mainland_river_runoff" and island["volcanic_origin"] == "excluded"
    assert senkaku["review"] == "hold" and senkaku["final"] == "shoal"
    assert senkaku["observer_jst"] == "2027-01-02"
    assert senkaku["observer_decision"] == "shoal" and not senkaku["volcanic_origin"]
    assert "30 December 2026" in senkaku["observer_note_en"] and "2026年12月30日" in senkaku["observer_note_ja"]
    assert all(bool(r["observer_note_en"]) == bool(r["observer_note_ja"]) == (r["pass_id"] == SENKAKU) for r in rows("candidates"))


def test_measurements():
    samples = rows("samples")
    assert len(samples) == 8
    water = {r["region"]: r for r in samples if r["pass_id"] == ISLAND}
    assert water["A"]["green"] == "0.0618" and water["B"]["green"] == "0.0749"
    assert all(r["pixels"] == "289" for r in water.values())
    heat = [r for r in samples if r["pass_id"] == GAROVE and r["reflectance"] == "TOA"]
    assert all(r["pixels"] == r["on_land_mask"] for r in heat)
    assert sum(int(r["pixels"]) for r in heat) == 17
    rec = {r["pass_id"]: r for r in rows("diagnostics")}
    assert len(rec) == 21 and set(rec) == {r["pass_id"] for r in rows("candidates") if r["reading_set"] == "existing"}
    assert rec[GAROVE]["ledger_dw_km2"] == "0.254" and rec[GAROVE]["repeat_dw_km2"] == "0.0296"


def test_image_associations():
    manifest, hashes = defaultdict(list), {}
    for r in rows("images"):
        url, view, key = r["url"], r["view"], r["pass_id"]
        assert re.fullmatch(r"https://gis\.ikgm\.net/submvolc/fig/survey-202610-v1/[\w-]+/[\w-]+\.jpg", url)
        assert re.fullmatch("[0-9a-f]{64}", r["sha256"]) and int(r["bytes"]) > 0
        assert hashes.setdefault(url, r["sha256"]) == r["sha256"]
        if view in {"A", "B", "C", "D", "heat", "flags"}:
            assert url.endswith("/" + view + "/" + key + ".jpg")
        if view == "comparison":
            assert key in r["compare_ids"].split("|")
        manifest[key].append(view)
    assert len(hashes) == 251 and sum(map(len, manifest.values())) == 262
    assert {"wide", "ql", "diagnosis"} <= set(manifest[ISLAND])
    assert dict(manifest) == {x["pass_id"]: x["views"].split("|") for x in rows("candidates")}

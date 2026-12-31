"""Integrity of the November survey and its observation-specific decisions."""
import csv
import re
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

BASE = Path(__file__).resolve().parents[1] / "db" / "validation" / "2026-11"
FID = "fid-442_20261120_L8_070"
ATA = "ata_20261122_S2B_86"
EAST = "fid-405_20261122_S2B_86"
HAZE = "fid-192_20261111_S2C_131"


def rows(name):
    with (BASE / (name + ".csv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def test_coverage_and_provenance():
    passes = rows("passes")
    assert len(passes) == len({x["pass_id"] for x in passes}) == 6134
    assert Counter(x["level"] for x in passes) == dict(L0=2678, LQ=497, L1=2916, L2=30, L3=13)
    assert Counter(x["screening"] for x in passes) == dict(ledger=5539, fixed=595)
    areas, days = defaultdict(list), defaultdict(list)
    ledger = set()
    for r in passes:
        z, t = r["area_id"], r["time"]
        assert t.startswith("2026-11-") and r["products"]
        assert r["pass_id"] == "_".join((z, t[:10].replace("-", ""), r["sat"], r["orbit"]))
        assert bool(r["final"]) == (r["level"] in {"L2", "L3"})
        if r["screening"] == "ledger":
            assert r["ledger_id"] and r["ledger_id"] not in ledger
            ledger.add(r["ledger_id"])
            delta = datetime.fromisoformat(t) - datetime.fromisoformat(r["ledger_time"])
            assert abs(delta.total_seconds()) <= 78
        else:
            assert not r["ledger_id"] and r["sat"] in {"L8", "L9"}
        areas[z].append(r)
        days[t[:10]].append(r)
    assert len(areas) == 543 and len(rows("areas")) == 626
    assert len(days) == len(rows("days")) == 30
    assert sum(int(r["visible"]) > 0 for r in rows("areas")) == 518
    for table, field, groups in (("areas", "area_id", areas), ("days", "day", days)):
        assert set(groups) <= {r[field] for r in rows(table)}
        for row in rows(table):
            sub = groups[row[field]]
            levels = Counter(r["level"] for r in sub)
            assert len(sub) == int(row["passes"]) == int(row["ledger"]) + int(row["fixed"])
            assert all(levels[k] == int(row[k]) for k in ("L0", "LQ", "L1", "L2", "L3"))
            assert int(row["visible"]) == sum(r["visibility"] in {"A", "B"} for r in sub)
            assert int(row["reviewed"]) == levels["L2"] + levels["L3"]
            assert int(row["observer"]) == int(row["pelorus"]) + int(row["haze"])
            assert int(row["pelorus"]) == sum(r["final"] == "owner" for r in sub)
            assert int(row["haze"]) == sum(r["final"] == "haze" for r in sub)


def test_review_scope():
    flagged = {r["pass_id"]: r for r in rows("passes") if r["final"]}
    candidates = rows("candidates")
    assert set(flagged) == {x["pass_id"] for x in candidates}
    assert len(flagged) == len(candidates) == 43
    assert Counter(x["reading_set"] for x in candidates) == dict(reuse=30, existing=5, new=8)
    for x in candidates:
        ref = flagged[x["pass_id"]]
        assert all(ref[k] == x[k] for k in ref.keys() & x.keys())
        assert x["note_en"] and x["note_ja"] and x["A_match"] and x["B_match"]
        assert bool(x["observer_jst"]) == bool(x["observer_decision"]) == (x["final"] in {"owner", "haze"})
        if not x["observer_jst"]:
            assert x["review"] == x["final"] and not x["volcanic_origin"]
    landsat = [r for r in candidates if r["sat"].startswith("L")]
    assert len(landsat) == 25 and sum(r["A_match"] == "none" for r in landsat) == 19
    assert all(r["C_match"] and r["landsat_rechecked"] == "1" for r in landsat)
    assert Counter(r["pixel_m"] for r in candidates) == {"20": 15, "30": 25, "40": 3}


def test_observer_decisions():
    obs = {r["pass_id"]: r for r in rows("candidates") if r["observer_jst"]}
    assert set(obs) == {FID, ATA, EAST, HAZE}
    assert obs[HAZE]["observer_decision"] == "sunlit_haze" and not obs[HAZE]["eruption_group"]
    assert obs[HAZE]["volcanic_origin"] == "excluded"
    assert obs[FID]["review"] == "water" and obs[FID]["observer_jst"] == "2026-12-31"
    assert obs[ATA]["products"] == obs[EAST]["products"] != obs[FID]["products"]
    event = [obs[k] for k in (FID, ATA, EAST)]
    assert all(r["observer_decision"] == "pumice_and_discoloured_water" for r in event)
    assert {r["source_area"] for r in event} == {"volcano-8-pelorus-reef"}
    assert {r["eruption_group"] for r in event} == {"pelorus-reef-202611"}
    assert obs[ATA]["observation_group"] == obs[EAST]["observation_group"] != obs[FID]["observation_group"]
    samples = rows("fid-442")
    assert len(samples) == 5 and all(r["pass_id"] == FID for r in samples)


def test_image_associations():
    manifest, hashes = defaultdict(list), {}
    for r in rows("images"):
        url, view, key = r["url"], r["view"], r["pass_id"]
        assert re.fullmatch(r"https://gis\.ikgm\.net/submvolc/fig/survey-202611-v1/[\w-]+/[\w-]+\.jpg", url)
        assert re.fullmatch("[0-9a-f]{64}", r["sha256"]) and int(r["bytes"]) > 0
        assert hashes.setdefault(url, r["sha256"]) == r["sha256"]
        if view in {"A", "B", "C", "D", "heat", "flags"}:
            assert url.endswith("/" + view + "/" + key + ".jpg")
        if view == "comparison":
            assert key in r["compare_ids"].split("|")
        manifest[key].append(view)
    assert len(hashes) == 200 and sum(map(len, manifest.values())) == 207
    assert {"wide", "strand", "diagnosis"} <= set(manifest[FID])
    assert dict(manifest) == {x["pass_id"]: x["views"].split("|") for x in rows("candidates")}

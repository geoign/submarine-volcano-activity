"""Integrity of the May survey."""
import csv
import re
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

BASE = Path(__file__).resolve().parents[1] / "db" / "validation" / "2026-05"
RAFT = "fid-568_20260525_S2B_59"


def rows(name):
    with (BASE / (name + ".csv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def test_coverage_and_provenance():
    passes = rows("passes")
    assert len(passes) == len({x["pass_id"] for x in passes}) == 6282
    assert Counter(x["level"] for x in passes) == dict(L0=2926, LQ=188, L1=3097, L2=49, L3=22)
    assert Counter(x["screening"] for x in passes) == dict(ledger=6278, fixed=4)
    areas, days = defaultdict(list), defaultdict(list)
    ledger = set()
    for r in passes:
        z, t = r["area_id"], r["time"]
        assert t.startswith("2026-05-") and r["products"]
        assert r["pass_id"] == "_".join((z, t[:10].replace("-", ""), r["sat"], r["orbit"]))
        assert bool(r["final"]) == (r["level"] in {"L2", "L3"})
        if r["screening"] == "ledger":
            assert r["ledger_id"] and r["ledger_id"] not in ledger
            ledger.add(r["ledger_id"])
            delta = datetime.fromisoformat(t) - datetime.fromisoformat(r["ledger_time"])
            assert abs(delta.total_seconds()) <= 80
        else:
            assert not r["ledger_id"] and r["sat"] in {"L8", "L9"}
        areas[z].append(r)
        days[t[:10]].append(r)
    assert len(areas) == 544 and len(rows("areas")) == 626
    assert len(days) == len(rows("days")) == 31
    assert sum(int(r["visible"]) > 0 for r in rows("areas")) == 528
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
    assert len(flagged) == len(candidates) == 71
    assert len({x["area_id"] for x in candidates}) == 53
    assert Counter(x["reason"] for x in candidates) == {"dw": 67, "fl": 4}
    assert Counter(x["final"] for x in candidates) == dict(shoal=12, coast=20, negative=34, blocked=4, owner=1)
    for x in candidates:
        ref = flagged[x["pass_id"]]
        assert all(ref[k] == x[k] for k in ref.keys() & x.keys())
        assert x["note_en"] and x["note_ja"] and x["toa_products"]
        assert all(x[k + "_match"] in {"none", "possible", "strong", "unusable"} for k in "ABC")
        assert all((x[k + "_match"] == "unusable") == (x[k + "_visibility"] == "blocked") for k in "ABC")
        for k in ("observer_jst", "observer_decision", "observer_note_en", "observer_note_ja",
                  "volcanic_origin", "source_area", "eruption_group"):
            assert bool(x[k]) == (x["pass_id"] == RAFT)
    landsat = [r for r in candidates if r["sat"].startswith("L")]
    negative = [r for r in landsat if r["A_match"] == "none"]
    assert len(landsat) == 33 and len(negative) == 17
    assert all(r["landsat_rechecked"] == ("1" if r in landsat else "") for r in candidates)
    assert Counter(r["final"] for r in negative) == dict(negative=16, blocked=1)
    assert Counter(r["pixel_m"] for r in candidates) == {"20.0": 31, "30.0": 33, "40.0": 7}
    changed = {r["pass_id"]: (r["review"], r["final"]) for r in candidates if r["review"] != r["final"]}
    assert changed == {RAFT: ("mats", "owner"), "new-hebrides-arc-17-16s_20260527_S2B_101": ("coast", "shoal"), "moutohora-island_20260524_S2C_129": ("water", "coast"), "north-kawio_20260512_S2B_17": ("shoal", "coast"), "north-kawio_20260507_S2C_17": ("shoal", "coast"), "north-kawio_20260502_S2B_17": ("shoal", "coast")}


def test_observer_decision():
    raft, = [r for r in rows("candidates") if r["final"] == "owner"]
    assert raft["pass_id"] == RAFT and raft["review"] == "mats"
    assert raft["observer_jst"] == "2027-01-02" and raft["observer_decision"] == "pumice"
    assert raft["volcanic_origin"] == "known_eruption" and raft["source_area"] == "titan-ridge"
    assert raft["eruption_group"] == "titan-ridge-202605"
    figure = [r for r in rows("images") if r["view"] == "wide"]
    assert [r["pass_id"] for r in figure] == [RAFT]
    assert figure[0]["compare_ids"].split("|")[0] == RAFT


def test_image_associations():
    manifest, hashes = defaultdict(list), {}
    for r in rows("images"):
        url, view, key = r["url"], r["view"], r["pass_id"]
        assert re.fullmatch(r"https://gis\.ikgm\.net/submvolc/fig/survey-202605-v1/[\w-]+/[\w-]+\.(jpg|png)", url)
        assert re.fullmatch("[0-9a-f]{64}", r["sha256"]) and int(r["bytes"]) > 0
        assert hashes.setdefault(url, r["sha256"]) == r["sha256"]
        if view in {"A", "B", "C", "D"}:
            assert url.endswith("/" + view + "/" + key + ".jpg")
        elif view in {"reference", "reference2"}:
            assert url.endswith("/reference/" + r["compare_ids"] + ".jpg")
        else:
            assert view in ["comparison", "wide"] and url.endswith(".png")
        manifest[key].append(view)
    assert len(hashes) == 293 and sum(map(len, manifest.values())) == 293
    assert all({"A", "B", "C", "D"} <= set(v) and len(set(v)) == len(v) for v in manifest.values())
    assert dict(manifest) == {x["pass_id"]: x["views"].split("|") for x in rows("candidates")}

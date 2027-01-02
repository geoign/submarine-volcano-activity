"""Integrity of the April survey."""
import csv
import re
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

BASE = Path(__file__).resolve().parents[1] / "db" / "validation" / "2026-04"
TURBID = {"rungapapa-knoll_20260414_S2C_129", "moutohora-island_20260416_L9_072", "moutohora-island_20260419_S2B_129"}


def rows(name):
    with (BASE / (name + ".csv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def test_coverage_and_provenance():
    passes = rows("passes")
    assert len(passes) == len({x["pass_id"] for x in passes}) == 5782
    assert Counter(x["level"] for x in passes) == dict(L0=2735, LQ=260, L1=2735, L2=35, L3=17)
    assert Counter(x["screening"] for x in passes) == dict(ledger=5779, fixed=3)
    areas, days = defaultdict(list), defaultdict(list)
    ledger = set()
    for r in passes:
        z, t = r["area_id"], r["time"]
        assert t.startswith("2026-04-") and r["products"]
        assert r["pass_id"] == "_".join((z, t[:10].replace("-", ""), r["sat"], r["orbit"]))
        assert bool(r["final"]) == (r["level"] in {"L2", "L3"})
        if r["screening"] == "ledger":
            assert r["ledger_id"] and r["ledger_id"] not in ledger
            ledger.add(r["ledger_id"])
            delta = datetime.fromisoformat(t) - datetime.fromisoformat(r["ledger_time"])
            assert abs(delta.total_seconds()) <= 83
        else:
            assert not r["ledger_id"] and r["sat"] in {"L8", "L9"}
        areas[z].append(r)
        days[t[:10]].append(r)
    assert len(areas) == 543 and len(rows("areas")) == 626
    assert len(days) == len(rows("days")) == 30
    assert sum(int(r["visible"]) > 0 for r in rows("areas")) == 532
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
    assert len(flagged) == len(candidates) == 52
    assert len({x["area_id"] for x in candidates}) == 41
    assert Counter(x["reason"] for x in candidates) == {"dw": 41, "dw+fl": 1, "dw+sc": 3, "sc": 4, "fl": 3}
    assert Counter(x["final"] for x in candidates) == dict(negative=29, shoal=6, coast=14, blocked=3)
    for x in candidates:
        ref = flagged[x["pass_id"]]
        assert all(ref[k] == x[k] for k in ref.keys() & x.keys())
        assert x["note_en"] and x["note_ja"] and x["toa_products"]
        assert all(x[k + "_match"] in {"none", "possible", "strong", "unusable"} for k in "ABC")
        assert all((x[k + "_match"] == "unusable") == (x[k + "_visibility"] == "blocked") for k in "ABC")
        assert not x["observer_jst"] and not x["observer_decision"]
        assert x["volcanic_origin"] == ("unknown" if x["final"] in {"water", "mats"} else "")
    landsat = [r for r in candidates if r["sat"].startswith("L")]
    negative = [r for r in landsat if r["A_match"] == "none"]
    assert len(landsat) == 28 and len(negative) == 17
    assert all(r["landsat_rechecked"] == ("1" if r in landsat else "") for r in candidates)
    assert Counter(r["final"] for r in negative) == dict(negative=16, shoal=1)
    assert Counter(r["pixel_m"] for r in candidates) == {"20.0": 21, "30.0": 28, "40.0": 3}
    changed = {r["pass_id"]: (r["review"], r["final"]) for r in candidates if r["review"] != r["final"]}
    assert changed == {"moutohora-island_20260419_S2B_129": ("water", "coast"), "moutohora-island_20260416_L9_072": ("water", "coast"), "rungapapa-knoll_20260414_S2C_129": ("water", "coast"), "little-barrier_20260412_S2B_29": ("water", "coast")}


def test_comparison_figures():
    figures = defaultdict(set)
    for r in rows("images"):
        if r["view"] == "comparison":
            figures[r["url"].rsplit("/", 1)[1]].add(r["pass_id"])
            assert r["pass_id"] in r["compare_ids"].split("|")
    assert set(figures) == {"bay-of-plenty.png", "hauraki-gulf.png", "tongariki.png"}
    assert figures["bay-of-plenty.png"] == TURBID
    reading = {r["pass_id"]: (r["review"], r["final"]) for r in rows("candidates")}
    assert all(reading[k] == ("water", "coast") for k in TURBID)


def test_image_associations():
    manifest, hashes = defaultdict(list), {}
    for r in rows("images"):
        url, view, key = r["url"], r["view"], r["pass_id"]
        assert re.fullmatch(r"https://gis\.ikgm\.net/submvolc/fig/survey-202604-v1/[\w-]+/[\w-]+\.(jpg|png)", url)
        assert re.fullmatch("[0-9a-f]{64}", r["sha256"]) and int(r["bytes"]) > 0
        assert hashes.setdefault(url, r["sha256"]) == r["sha256"]
        if view in {"A", "B", "C", "D"}:
            assert url.endswith("/" + view + "/" + key + ".jpg")
        elif view in {"reference", "reference2"}:
            assert url.endswith("/reference/" + r["compare_ids"] + ".jpg")
        else:
            assert view in ["comparison"] and url.endswith(".png")
        manifest[key].append(view)
    assert len(hashes) == 220 and sum(map(len, manifest.values())) == 222
    assert all({"A", "B", "C", "D"} <= set(v) and len(set(v)) == len(v) for v in manifest.values())
    assert dict(manifest) == {x["pass_id"]: x["views"].split("|") for x in rows("candidates")}

"""Integrity of the August survey and the two-month fid-676 comparison."""
import csv
import re
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

BASE = Path(__file__).resolve().parents[1] / "db" / "validation" / "2026-08"
FID = "fid-676_20260805_L9_001"
SENKAKU = "senkaku-islands_20260803_L8_116"
SEPT = "fid-676_20260906_L9_001"


def rows(name):
    with (BASE / (name + ".csv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def test_coverage_and_provenance():
    passes = rows("passes")
    assert len(passes) == len({x["pass_id"] for x in passes}) == 6366
    assert Counter(x["level"] for x in passes) == dict(L0=2866, LQ=232, L1=3202, L2=52, L3=14)
    assert Counter(x["screening"] for x in passes) == dict(ledger=6362, fixed=4)
    areas, days = defaultdict(list), defaultdict(list)
    ledger = set()
    for r in passes:
        z, t = r["area_id"], r["time"]
        assert t.startswith("2026-08-") and r["products"]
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
    assert len(days) == len(rows("days")) == 31
    assert sum(int(r["visible"]) > 0 for r in rows("areas")) == 506
    for table, field, groups in (("areas", "area_id", areas), ("days", "day", days)):
        assert set(groups) <= {r[field] for r in rows(table)}
        for row in rows(table):
            sub = groups[row[field]]
            levels = Counter(r["level"] for r in sub)
            assert len(sub) == int(row["passes"]) == int(row["ledger"]) + int(row["fixed"])
            assert all(levels[k] == int(row[k]) for k in ("L0", "LQ", "L1", "L2", "L3"))
            assert int(row["visible"]) == sum(r["visibility"] in {"A", "B"} for r in sub)
            assert int(row["reviewed"]) == levels["L2"] + levels["L3"]
            assert int(row["observer"]) == sum(r["pass_id"] == SENKAKU for r in sub)
            assert int(row["floating"]) == sum(r["final"] == "mats" for r in sub)
            assert int(row["unreadable"]) == sum(r["final"] == "blocked" for r in sub)


def test_review_scope():
    flagged = {r["pass_id"]: r for r in rows("passes") if r["final"]}
    candidates = rows("candidates")
    assert set(flagged) == {x["pass_id"] for x in candidates}
    assert len(flagged) == len(candidates) == 66
    assert len({x["area_id"] for x in candidates}) == 40
    assert Counter(x["reason"] for x in candidates) == dict(dw=59, fl=6, ap=1)
    assert Counter(x["final"] for x in candidates) == dict(negative=20, shoal=11, coast=27, mats=1, blocked=7)
    for x in candidates:
        ref = flagged[x["pass_id"]]
        assert all(ref[k] == x[k] for k in ref.keys() & x.keys())
        assert x["note_en"] and x["note_ja"] and x["toa_products"]
        assert all(x[k + "_match"] in {"none", "possible", "strong", "unusable"} for k in "ABC")
        assert bool(x["observer_jst"]) == bool(x["observer_decision"]) == (x["pass_id"] == SENKAKU)
        assert bool(x["observer_note_ja"]) == bool(x["observer_note_en"]) == (x["pass_id"] in {FID, SENKAKU})
    landsat = [r for r in candidates if r["sat"].startswith("L")]
    negative = [r for r in landsat if r["A_match"] == "none"]
    assert len(landsat) == 28 and len(negative) == 12
    assert all(r["landsat_rechecked"] == "1" for r in landsat)
    assert all(r["final"] == "negative" for r in negative)
    assert Counter(r["pixel_m"] for r in candidates) == {"20": 31, "30": 28, "40": 7}
    changed = {r["pass_id"]: (r["review"], r["final"]) for r in candidates if r["review"] != r["final"]}
    assert changed == {"hsiaolanyu_20260802_L9_117": ("water", "coast")}


def test_senkaku_decision():
    r = next(x for x in rows("candidates") if x["pass_id"] == SENKAKU)
    assert r["observer_jst"] == "2027-01-02" and not r["volcanic_origin"]
    assert r["final"] == r["observer_decision"] == "shoal"
    assert "Tobise" in r["observer_note_en"] and "飛瀬" in r["observer_note_ja"]


def test_observer_note_and_reflectance():
    aug = next(x for x in rows("candidates") if x["pass_id"] == FID)
    with (BASE.parent / "2026-09" / "candidates.csv").open(encoding="utf-8", newline="") as f:
        sep = next(x for x in csv.DictReader(f) if x["pass_id"] == SEPT)
    assert aug["review"] == "mats" and sep["review"] == "negative"
    for r in (aug, sep):
        assert r["final"] == "mats" and r["volcanic_origin"] == "unknown"
        assert float(r["fl_km2"]) == 0 and r["reason"] == "dw"
        assert "軽石ラフト" in r["observer_note_ja"] and "ホンダワラ類" in r["observer_note_ja"]
        assert "Sargassum" in r["observer_note_en"] and "2 January 2027" in r["observer_note_en"]
    samples = rows("samples")
    assert Counter(x["pass_id"] for x in samples) == {FID: 6, SEPT: 11}
    for x in samples:
        assert float(x["toa_n"]) - float(x["toa_s"]) > 0.09
        assert bool(int(x["kept"])) == (int(x["qa_pixel"]) & 62 == 0)
    for key, counts in ((FID, [9, 6, 2, 0]), (SEPT, [10, 10, 8, 7])):
        assert sum(int(x["kept"]) for x in samples if x["pass_id"] == key) == counts[1]
        assert [int(x["inside_after_qa"]) for x in rows("sensitivity") if x["pass_id"] == key] == counts
    assert {x["pass_id"] for x in rows("peaks")} == {SENKAKU, "senkaku-islands_20261030_L9_116"}


def test_image_associations():
    manifest, hashes = defaultdict(list), {}
    for r in rows("images"):
        url, view, key = r["url"], r["view"], r["pass_id"]
        assert re.fullmatch(r"https://gis\.ikgm\.net/submvolc/fig/survey-202608-v1/[\w-]+/[\w-]+\.(jpg|png)", url)
        assert re.fullmatch("[0-9a-f]{64}", r["sha256"]) and int(r["bytes"]) > 0
        assert hashes.setdefault(url, r["sha256"]) == r["sha256"]
        if view in {"A", "B", "C", "D"}:
            assert url.endswith("/" + view + "/" + key + ".jpg")
        elif view in {"reference", "reference2"}:
            assert url.endswith("/reference/" + r["compare_ids"] + ".jpg")
        else:
            assert view in {"comparison", "masks"} and url.endswith(".png")
        manifest[key].append(view)
    assert len(hashes) == 274 and sum(map(len, manifest.values())) == 280
    assert all({"A", "B", "C", "D"} <= set(v) and len(set(v)) == len(v) for v in manifest.values())
    assert {"reference", "comparison"} <= set(manifest[FID])
    assert dict(manifest) == {x["pass_id"]: x["views"].split("|") for x in rows("candidates")}

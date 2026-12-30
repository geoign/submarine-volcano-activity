"""Cross-check the dated supplement independently of the changing live data."""
from collections import Counter, defaultdict
import csv
from pathlib import Path

DB = Path(__file__).resolve().parents[1] / "db"
FOUR = DB / "validation" / "four"


def read(path):
    with path.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def test_four_coverage():
    passes = read(FOUR / "passes.csv")
    annual = read(FOUR / "annual.csv")
    areas = {"hunga-se": 1185, "niuatahi": 1225, "moekeshiwan": 3303, "kyurokujima": 4694}
    assert areas.keys() <= {r["area_id"] for r in read(DB / "areas.csv")}
    assert Counter(p["area_id"] for p in passes) == areas
    assert len({p["pass_id"] for p in passes}) == len(passes) == 10407
    assert Counter(p["screen"] for p in passes) == {"existing": 3026, "new": 7379, "repeat": 2}
    yearly = defaultdict(Counter)
    for p in passes:
        c = yearly[p["area_id"], p["time"][:4]]
        c["passes"] += 1
        c[{"A": "ab", "B": "ab", "Q": "quality", "C": "c"}[p["visibility"]]] += 1
        if p["screen"] != "existing":
            c["processed"] += 1
            c["zero_valid"] += float(p["valid_fraction"]) == 0
        assert bool(p["final"]) == (p["level"] in {"L2", "L3", "S2", "S3"})
        if p["final"]:
            c["reviewed"] += 1
            c[p["final"]] += 1
            c["sentinel2" if p["sensor"] == "Sentinel-2" else "landsat"] += 1
            c[{"retrospective": "standard", "supplementary": "supplementary"}.get(p["source"], "existing")] += 1
    assert len(annual) == 220
    assert {(a["area_id"], a["year"]) for a in annual} == {
        (area, str(year)) for area in areas for year in range(1972, 2027)}
    for a in annual:
        tally = yearly[a["area_id"], a["year"]]
        for key, value in a.items():
            if key not in ("area_id", "year"):
                assert int(value) == tally[key], (a["area_id"], a["year"], key)


def test_four_review():
    selected = {p["pass_id"]: p for p in read(FOUR / "passes.csv") if p["final"]}
    review = read(FOUR / "candidates.csv")
    assert len(review) == 149
    assert {r["pass_id"] for r in review} == selected.keys()
    assert Counter(r["final"] for r in review) == dict(
        open=1, bay=12, front=3, reef=4, hold=18, negative=89, blocked=22)
    assert Counter(r["final"] for r in review if r["screen"] == "new") == dict(
        bay=2, reef=2, hold=3, negative=63, blocked=13)
    for r in review:
        p = selected[r["pass_id"]]
        assert all(r[k] == p[k] for k in p.keys() & r.keys())
        assert r["A_match"] and r["B_match"] and r["products"]
        assert bool(r["observer_jst"]) == (r["initial"] != r["final"])
    assert Counter(v for r in review for v in r["views"].split("|")) == dict(
        A=149, B=149, C=135, D=73, wide=13)
    decision, = [r for r in review if r["observer_jst"]]
    assert decision["pass_id"] == "niuatahi_20250501_S2B_86"
    assert decision["time"] == "2025-05-01T21:59:58"
    assert decision["observer_jst"] == "2026-12-30"
    assert decision["initial"] == "hold" and decision["final"] == "negative"
    assert "雲影" in decision["note_ja"] and "haze" in decision["note_en"]

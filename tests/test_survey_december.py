"""Frozen survey. Check observation identity, coverage and explicit decisions."""
import csv
from collections import Counter, defaultdict
from pathlib import Path
import re

BASE = Path(__file__).resolve().parents[1] / "db" / "validation" / "2026-12"
ATA = {"ata-caldera_20261201_S2B_60", "ata-caldera_20261221_S2B_60"}


def rows(name):
    with (BASE / (name + ".csv")).open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream))


def test_coverage():
    by_area, by_day = defaultdict(list), defaultdict(list)
    passes = rows("passes")
    assert len({r["pass_id"] for r in passes}) == len(passes) == 5303
    assert Counter(r["level"] for r in passes) == dict(L0=2074, LQ=546, L1=2608, L2=49, L3=26)
    for p in passes:
        day = p["time"][:10]
        assert "2026-12-01" <= day <= "2026-12-29"
        assert p["pass_id"] == "_".join([p["area_id"], day.replace("-", ""), p["sat"], p["orbit"]])
        assert p["sat"] in {"L8", "L9", "S2A", "S2B", "S2C"} and p["products"]
        by_area[p["area_id"]].append(p)
        by_day[day].append(p)
    assert len(by_area) == 543 and len(by_day) == 29
    for kind, key, size, group in [("areas", "area_id", 626, by_area), ("days", "day", 29, by_day)]:
        data = rows(kind)
        assert len(data) == len({x[key] for x in data}) == size
        assert set(group) <= {x[key] for x in data}
        for x in data:
            sub = group.get(x[key], [])
            levels = Counter(t["level"] for t in sub)
            assert all(levels[q] == int(x[q]) for q in ("L0", "L1", "L2", "L3", "LQ"))
            assert int(x["visible"]) == sum(t["visibility"] in {"A", "B"} for t in sub)
            assert int(x["passes"]) == len(sub)
            assert int(x["reviewed"]) == levels["L2"] + levels["L3"]
            assert int(x["observer"]) == sum(t["final"] == "owner" or t["pass_id"] in ATA for t in sub)
            assert int(x["water_candidates"]) == sum(t["final"] == "water" for t in sub)


def test_readings():
    flagged = {p["pass_id"]: p for p in rows("passes") if p["level"] in {"L2", "L3"}}
    review = rows("candidates")
    assert len(review) == len(flagged) == 75
    assert len({x["area_id"] for x in review}) == 35
    assert set(flagged) == {x["pass_id"] for x in review}
    assert Counter(x["final"] for x in review) == dict(owner=2, water=2, shoal=40, coast=7, negative=21, blocked=3)
    observer = {"isla-darwin_20261229_S2B_40", "balintang_20261217_S2B_3"}
    for x in review:
        p = flagged[x["pass_id"]]
        assert all(x[k] == p[k] for k in p.keys() & x.keys())
        assert bool(x["observer_jst"]) == (x["pass_id"] in observer | ATA)
        assert (x["pass_id"] in observer) == (x["final"] == "owner")
        assert bool(x["observer_note_en"]) == bool(x["observer_note_ja"]) == (x["pass_id"] in ATA)
        if x["pass_id"] in observer:
            assert x["observer_jst"] == "2026-12-30" and x["review"] == "hold"
            assert x["observer_decision"] == "discoloured_water" and x["volcanic_origin"] == "unknown"
        elif x["pass_id"] in ATA:
            assert x["observer_jst"] == "2027-01-02" and x["review"] == "water"
            assert x["final"] == x["observer_decision"] == "coast" and not x["volcanic_origin"]
        else:
            assert x["review"] == x["final"] and not x["observer_decision"]
        assert x["note_en"] and x["note_ja"] and x["A_match"] and x["B_match"]
    landsat = [x for x in review if x["sat"].startswith("L")]
    assert len(landsat) == 24 and all(x["C_match"] for x in landsat)
    assert sum(x["A_match"] == "none" for x in landsat) == 18
    assert sum(bool(x["C_match"]) for x in review) == 53
    assert {x["pass_id"] for x in review if x["final"] == "water"} == {
        "isla-darwin_20261209_S2B_40", "isla-darwin_20261219_S2B_40"}


def test_survey_links():
    images = rows("images")
    manifest = defaultdict(list)
    hashes = {}
    assert len(images) == 386
    for row in images:
        k, url = row["pass_id"], row["url"]
        assert re.fullmatch(r"https://gis\.ikgm\.net/submvolc/fig/survey-202612-v1/[\w-]+/[\w-]+\.jpg", url)
        assert re.fullmatch("[0-9a-f]{64}", row["sha256"]) and int(row["bytes"]) > 0
        assert hashes.setdefault(url, row["sha256"]) == row["sha256"]
        if row["view"] in {"A", "B", "C", "D", "flags"}:
            assert url.endswith("/" + row["view"] + "/" + k + ".jpg")
        manifest[k].append(row["view"])
    assert len(hashes) == 340
    assert dict(manifest) == {x["pass_id"]: x["views"].split("|") for x in rows("candidates")}
    pts = rows("ata-north")
    assert len(pts) == 8 and all(x["pass_id"] in manifest for x in pts)
    assert {x["point"]: x["flagged_of_100"] for x in pts if x["time"][:10] == "2026-12-01"} == {
        "A": "0", "B": "0", "C": "86", "D": "0"}

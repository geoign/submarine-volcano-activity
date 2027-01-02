"""Integrity of the July survey and of the position of the Senkaku patch."""
import csv
import re
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

BASE = Path(__file__).resolve().parents[1] / "db" / "validation" / "2026-07"
SENKAKU = {"senkaku-islands_20260715_S2C_3", "senkaku-islands_20260720_S2B_3"}


def rows(name):
    with (BASE / (name + ".csv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def test_coverage_and_provenance():
    passes = rows("passes")
    assert len(passes) == len({x["pass_id"] for x in passes}) == 6108
    assert Counter(x["level"] for x in passes) == dict(L0=2588, LQ=134, L1=3326, L2=43, L3=17)
    assert Counter(x["screening"] for x in passes) == dict(ledger=6103, fixed=5)
    areas, days = defaultdict(list), defaultdict(list)
    ledger = set()
    for r in passes:
        z, t = r["area_id"], r["time"]
        assert t.startswith("2026-07-") and r["products"]
        assert r["pass_id"] == "_".join((z, t[:10].replace("-", ""), r["sat"], r["orbit"]))
        assert bool(r["final"]) == (r["level"] in {"L2", "L3"})
        if r["screening"] == "ledger":
            assert r["ledger_id"] and r["ledger_id"] not in ledger
            ledger.add(r["ledger_id"])
            delta = datetime.fromisoformat(t) - datetime.fromisoformat(r["ledger_time"])
            assert abs(delta.total_seconds()) <= 82
        else:
            assert not r["ledger_id"] and r["sat"] in {"L8", "L9", "S2C"}
        areas[z].append(r)
        days[t[:10]].append(r)
    assert len(areas) == 538 and len(rows("areas")) == 626
    assert len(days) == len(rows("days")) == 31
    assert sum(int(r["visible"]) > 0 for r in rows("areas")) == 507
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
    assert len(flagged) == len(candidates) == 60
    assert len({x["area_id"] for x in candidates}) == 42
    assert Counter(x["reason"] for x in candidates) == {"dw+th": 1, "dw": 58, "dw+fl": 1}
    assert Counter(x["final"] for x in candidates) == dict(negative=33, coast=11, blocked=5, shoal=11)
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
    assert len(landsat) == 32 and len(negative) == 14
    assert all(r["landsat_rechecked"] == ("1" if r in landsat else "") for r in candidates)
    assert Counter(r["final"] for r in negative) == dict(negative=14)
    assert Counter(r["pixel_m"] for r in candidates) == {"20": 22, "30": 32, "40": 6}
    changed = {r["pass_id"]: (r["review"], r["final"]) for r in candidates if r["review"] != r["final"]}
    assert changed == {"senkaku-islands_20260720_S2B_3": ("coast", "shoal"), "fid-598_20260717_L9_117": ("water", "negative"), "north-kawio_20260716_S2C_17": ("shoal", "coast"), "senkaku-islands_20260715_S2C_3": ("coast", "shoal"), "mabudis-siayan_20260705_S2C_3": ("shoal", "coast")}


def test_senkaku_positions():
    peaks = rows("peaks")
    assert len(peaks) == 4 and SENKAKU <= {r["pass_id"] for r in peaks}
    assert all(abs(float(r["lat"]) - 25.7355) < 0.0002 and abs(float(r["lon"]) - 123.5063) < 0.0003 for r in peaks)
    assert all(float(r["green_minus_swir1"]) > 1.9 * float(r["median_800m"]) for r in peaks)
    figure = [r for r in rows("images") if r["pass_id"] in SENKAKU and r["view"] == "comparison"]
    assert len(figure) == 2 and all(set(r["compare_ids"].split("|")) == {x["pass_id"] for x in peaks} for r in figure)


def test_image_associations():
    manifest, hashes = defaultdict(list), {}
    for r in rows("images"):
        url, view, key = r["url"], r["view"], r["pass_id"]
        assert re.fullmatch(r"https://gis\.ikgm\.net/submvolc/fig/survey-202607-v1/[\w-]+/[\w-]+\.(jpg|png)", url)
        assert re.fullmatch("[0-9a-f]{64}", r["sha256"]) and int(r["bytes"]) > 0
        assert hashes.setdefault(url, r["sha256"]) == r["sha256"]
        if view in {"A", "B", "C", "D"}:
            assert url.endswith("/" + view + "/" + key + ".jpg")
        elif view in {"reference", "reference2"}:
            assert url.endswith("/reference/" + r["compare_ids"] + ".jpg")
        else:
            assert view in ["comparison"] and url.endswith(".png")
        manifest[key].append(view)
    assert len(hashes) == 245 and sum(map(len, manifest.values())) == 248
    assert all({"A", "B", "C", "D"} <= set(v) and len(set(v)) == len(v) for v in manifest.values())
    assert dict(manifest) == {x["pass_id"]: x["views"].split("|") for x in rows("candidates")}

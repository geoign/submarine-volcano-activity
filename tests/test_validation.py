"""Reconcile the December 2026 supplemental tables without private inputs."""
import csv
from collections import Counter
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "db"
PUBLIC = DATA / "validation"


def rows(name):
    with (PUBLIC / (name + ".csv")).open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream))


def test_area_and_dates():
    tests = rows("observations")
    assert Counter(t["study"] for t in tests) == dict(pilot=24, audit=228, recheck=50, focused=15)
    assert len({t["pass_id"] for t in tests}) == 280
    assert len({t["area_id"] for t in tests}) == 101
    by_id = {t["id"]: t for t in tests}
    assert len(by_id) == len(tests)
    assert {r["id"] for r in rows("focused")} == {t["id"] for t in tests if t["study"] == "focused"}
    cross = {(r["source"], r["zone_id"]): r["area_id"] for r in rows("../crosswalk")}
    for t in tests:
        assert cross[t["part"], t["zone_id"].removesuffix("-LS")] == t["area_id"]
        assert t["pass_id"] == "_".join([t["zone_id"], t["time"].replace("-", "").replace(":", ""), t["sat"]])
        if t["parent"]:
            assert by_id[t["parent"]]["area_id"] == t["area_id"]
    dates = rows("dates")
    assert len({(d["parent"], d["time"][:10]) for d in dates}) == 96
    assert Counter(d["role"] for d in dates) == dict(target=17, context=19, absent=68)
    for d in dates:
        assert (by_id[d["parent"]]["pass_id"] == d["pass_id"]) == (d["role"] == "target")
        if d["test"]:
            assert by_id[d["test"]]["pass_id"] == d["pass_id"]
    assert {t["id"] for t in tests if t["reason"] == "negative_correction"} == {"V037", "V059", "V065", "V169"}
    assert by_id["V059"]["reference"] == "negative" and by_id["B039"]["time"].startswith("2018-07-11")
    assert by_id["V046"]["phenomena"] == "plume"
    assert by_id["V215"]["reason"] == "wave_only"


def test_scores():
    tests = rows("observations")
    readings = rows("readings")
    answers = {(r["id"], r["model"], r["variant"]): r for r in readings}
    assert len(answers) == len(readings) == 1557
    adjusted = {r["id"] for r in readings if r["variant"] == "adjusted"}
    assert len(adjusted) == 5
    scores = rows("scores")
    assert len(scores) == 18
    for row in scores:
        counts = Counter()
        for t in tests:
            if t["study"] != row["study"] or t["scope"] == "deferred":
                continue
            if row["scope"] == "main" and t["scope"] != "main":
                continue
            variant = row["variant"]
            if variant == "adjusted" and t["id"] not in adjusted:
                variant = "standard"
            a = answers[t["id"], row["model"], variant]
            positive = a["verdict"] in {"volcanic_possible", "volcanic_likely"}
            unusable = a["verdict"] == "unusable"
            candidate = t["reference"] == "candidate"
            correct = not t["phenomena"] or bool(set(t["phenomena"].split()) & set(a["phenomena"].split()))
            detected = candidate and positive and correct
            counts.update(dict(n=1, candidates=candidate, controls=not candidate,
                               detected=detected, false_positive=positive and not candidate,
                               wrong_type=candidate and positive and not correct, unusable=unusable,
                               unusable_negative=unusable and not candidate,
                               matches=detected or (not candidate and a["verdict"] == "non_volcanic")))
        assert counts == {k: int(row[k]) for k in counts}


def test_history():
    images = rows("fid-649")
    assert len(images) == len({x["image_id"] for x in images}) == 2519
    assert len({x["time"][:10] for x in images}) == 2264
    assert Counter(x["screen"] for x in images) == dict(unusable=1870, partial=439, uncertain=57,
                                                       no_match=133, flagged=19, reference=1)
    assert [x["time"][:10] for x in images if x["resolution"] == "reference"] == ["2026-05-30"]
    assert [x["time"][:10] for x in images if x["resolution"] == "scan_stripes"] == ["1986-11-08"]
    assert sum(x["resolution"] == "no_anomaly" for x in images) == 4

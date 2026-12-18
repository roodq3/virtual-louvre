"""Check the 346 register and infer relative display distances in AD100472.

Hold out the first relief as an independent check. No room placement is made.
Pass an optional path to the full-resolution installation photograph to
check that the measurement grid refers to the same 2200 by 1642 plate.
"""
import argparse
from collections import Counter
import csv
import hashlib
from pathlib import Path
from statistics import median

FOLDER = Path(__file__).resolve().parent
DIGEST = "37aba6baa6e83a0f267c8769d563f293b2b7e0c689cb2cff8135bfaef1cd00eb"
# Visible front faces, with thickness excluded where distinguishable.
# (ARK, left, right, upper edge, lower edge) on the full plate.
# For the second panel the lowest point is the projecting central tenon.
RELIEFS = [
    ("cl010279041", 202, 395, 643, 922),
    ("cl010279051", 414, 519, 673, 827),
    ("cl010279040", 543, 658, 684, 856),
    ("cl010277246", 666, 718, 745, 861),
]


def audit():
    with (FOLDER / "346-audit.csv").open(encoding="utf-8-sig", newline="") as f:
        records = list(csv.DictReader(f))
    by_id = {row["ARK"]: row for row in records}
    assert len(records) == len(by_id) == 19
    assert all("Salle 346 " in r["2025年6月位置"] for r in records)
    assert all(r["馆藏档案"].endswith("/" + r["ARK"]) for r in records)
    assert sum(int(r["2025年馆图数"]) for r in records) == 54
    assert sum(int(r["复核馆图数"]) for r in records) == 59
    assert {r["ARK"] for r in records if r["复核分类"] != "同厅"} == {
        "cl010252497", "cl010262273"
    }
    current = [r for r in records if r["复核分类"] == "同厅"]
    assert sum(int(r["复核馆图数"]) for r in current) == 42
    cases = Counter(r["复核位置"].partition("Vitrine ")[2] for r in current)
    assert cases == {"1": 9, "2": 7, "": 1}
    print("2010 identification and 2026 cabinet numbers are separate observations.")
    for r in current:
        old = r["2025年6月位置"].partition("Vitrine ")[2]
        new = r["复核位置"].partition("Vitrine ")[2]
        if old != new:
            print(r["馆藏号"], old or "room only", "to case", new)
    with (FOLDER / "346-reliefs.csv").open(encoding="utf-8-sig", newline="") as f:
        observed = list(csv.DictReader(f))
    assert [r["ARK"] for r in observed] == [r[0] for r in RELIEFS]
    first = observed[0]
    assert first["ARK"] not in by_id
    assert "Rodez" in first["旧档位置"] and "Salle 346 " in first["复核位置"]
    by_id[first["ARK"]] = first
    for row in observed:
        check = by_id[row["ARK"]]
        assert row["馆藏号"] in check["馆藏号"]
        assert row["高度cm"] == check["高度cm"]
    return by_id


def project(data, vanishing):
    # Along a plane parallel to the gallery axis, u = v + b/(z-z0).
    # Local vertical scale and (v-u) are proportional. Recover this
    # factor from the three known heights, then check the fourth one.
    factors = []
    for ark, x0, x1, y0, y1 in RELIEFS[1:]:
        r = data[ark]
        assert r["复核分类"] == "同厅"
        h = float(r["高度cm"]) / 100
        factors.append((y1-y0) / (h * (vanishing-(x0+x1)/2)))
    scale = median(factors)
    print("Vanishing column", vanishing)
    for ark, x0, x1, y0, y1 in RELIEFS:
        h = (y1-y0) / (scale * (vanishing-(x0+x1)/2))
        measured = float(data[ark]["高度cm"]) / 100
        print(data[ark]["馆藏号"], round(h, 3), "m vs", measured, "m")
        # Loose margin: perspective, depth and partially obscured edges.
        assert abs(h - measured) < 0.05


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("photo", nargs="?", type=Path)
    args = parser.parse_args()
    if args.photo and hashlib.sha256(args.photo.read_bytes()).hexdigest() != DIGEST:
        parser.error("Expected the original AD100472.jpg from the Louvre")
    records = audit()
    for pixel in (1510, 1590, 1670):
        project(records, pixel)

"""Relative sightlines in Antoine Mongodin's photograph of the Salle des Caryatides.

Run python research/calibrate348.py with the local CSV. Optionally provide the
original _MG_6808.jpg to verify its digest before using these pixel coordinates.
These are camera-relative estimates only. No gallery positions are changed.
"""
import argparse
from collections import Counter
import csv
import hashlib
from pathlib import Path

HERE = Path(__file__).resolve().parent
DIGEST = "d1211d28cfba711242a3ffac764ec2aceebd8315a6a5dcb9ba83fe9c5b9aad12"
# EOS 6D, EXIF 32 mm, nominal full-frame width. Processing/crop unknown.
PIXELS, LENS, SENSOR = 2200, 32.0, 36.0
FOCAL = PIXELS * LENS / SENSOR
# ARK, horizontal midpoint, top pixel, lower edge of marble, endpoint uncertainty.
# The right and left limits of the figure need not be those of its support.
POINTS = [
    ("cl010278726", 329, 886, 1222, 12),
    ("cl010278930", 1101, 855, 1163, 10),
    ("cl010279218", 867, 897, 1078, 9),
    ("cl010279157", 1320, 918, 1092, 8),
    # East pair. The rectangular column and branching trunk distinguish
    # the two flautists even when the hands and instruments overlap.
    ("cl010278936", 1558, 976, 1116, 8),
    ("cl010278937", 1597, 971, 1130, 8),
]
# Pairs are hypotheses tested against the visible porphyry cylinders.
# The white mouldings are not consistently distinguishable in the photo.
BASES = [
    ("cl010279218", "cl010305728", 1078, 1164),
    ("cl010279157", "cl010305729", 1092, 1180),
]


def audit():
    with (HERE / "348-audit.csv").open(encoding="utf-8-sig", newline="") as f:
        records = list(csv.DictReader(f))
    assert len(records) == len({row["ARK"] for row in records}) == 38
    assert Counter(row["复核分类"] for row in records) == {
        "同厅": 34, "其他厅": 1, "未展出": 2, "馆外地点": 1,
    }
    for field in ("2025年馆图数", "复核馆图数"):
        assert sum(int(r[field]) for r in records) == 394
    for r in records:
        assert r["馆藏档案"].endswith("/" + r["ARK"])
        assert ("Salle 348 " in r["复核位置"]) == (r["复核分类"] == "同厅")
    return {r["ARK"]: r for r in records}


def project(records):
    scales = {}
    print("Inventory, pixels per metre, lateral offset, optical depth, depth sensitivity (metres)")
    for ark, x, top, bottom, edge in POINTS:
        r = records[ark]
        assert r["复核分类"] == "同厅"
        height = float(r["高度cm"]) / 100
        span = bottom - top
        scale = scales[ark] = span / height
        # Independent sensitivity test. Vary effective focal length by 10%
        # and the two endpoints in opposite directions, keeping height fixed.
        near = FOCAL * 0.9 * height / (span + 2 * edge)
        far = FOCAL * 1.1 * height / (span - 2 * edge)
        print(r["馆藏号"].split(" | ")[0], f"{scale:.1f}", f"{(x - PIXELS / 2) / scale:+.2f}",
              f"{FOCAL / scale:.2f}", f"{near:.2f} – {far:.2f}")
    for sculpture, pedestal, top, bottom in BASES:
        r = records[pedestal]
        assert r["复核分类"] == "同厅"
        expected = float(r["高度cm"]) / 100 * scales[sculpture]
        print(r["馆藏号"], f"projected {expected:.1f} px, full base outline {bottom - top} px")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("photo", nargs="?", type=Path)
    args = parser.parse_args()
    if args.photo and hashlib.sha256(args.photo.read_bytes()).hexdigest() != DIGEST:
        parser.error("Expected the 2200 × 1466 Louvre photograph _MG_6808.jpg")
    project(audit())

"""Estimate the clear space behind OA 6112 from the width of two near-parallel edges.
Usage: python research/grogScale.py [path/to/_MG_6236.jpg]
"""
import argparse
import csv
from itertools import product
from pathlib import Path

PHOTO = "https://collections.louvre.fr/media/room_image/_MG_6236.jpg"


def estimate(focal_px, commode_span=513, desk_span=877):
    # Distances to the FRONT edges. The commode projects towards the desk.
    front_c = focal_px * 1.82 / commode_span
    front_d = focal_px * 1.84 / desk_span
    clear = front_c - front_d - .98
    return clear, .69 + clear + .98 / 2


def report(path=None):
    with Path(__file__).with_name("629-audit.csv").open(encoding="utf-8-sig") as f:
        inventory = {row["馆藏号"]: row["尺寸"] for row in csv.DictReader(f)}
    for number, w, d in [("OA 10374", 182, 69), ("OA 6112", 184, 98)]:
        assert f"Largeur {w} cm" in inventory[number]
        assert f"Profondeur {d} cm" in inventory[number]
    if path:
        from PIL import Image
        with Image.open(path) as image:
            assert image.size == (2200, 1467)
            exif = image.getexif()
            assert exif[272] == "Canon EOS 6D" and exif.get_ifd(34665)[37386] == 24
    # Approximate 36 mm full-frame width. Also test a crop of up to 15%
    # across the width. This is a sensitivity exercise, not a known crop.
    focal = 2200 * 24 / 36
    gap, center = estimate(focal)
    # The most prominent front corners in the 2200px image: x=817..1330
    # for the chest and 705..1582 for the shaped leather-topped desk.
    # Allow 6 pixels per corner and test both signs for the width.
    limits = [estimate(f, c, d) for f, c, d in product(
        [focal, focal / .85], [501, 525], [865, 889]
    )]
    assert all(0 < v[0] < v[1] for v in limits)
    for i, (label, nominal) in enumerate([("clearance", gap), ("desk centre from back wall", center)]):
        low = min(v[i] for v in limits)
        high = max(v[i] for v in limits)
        print(f"{label} {nominal:.3f} m, sensitivity {low:.3f}–{high:.3f} m")
    return gap, center


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("photo", nargs="?", help=PHOTO)
    report(parser.parse_args().photo)


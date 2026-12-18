"""Check the room 630 rear wall against the two painted doors.

The coordinate intervals vary independent readings, not the unknown distortion
or amount of trim covering the painted wood. All source widths are in metres.
"""
import csv
from itertools import product
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent


def wall(lo, hi, panel_lo, panel_hi, width):
    return (hi - lo) * width / (panel_hi - panel_lo)


def report():
    with (ROOT / "630-audit.csv").open(encoding="utf-8-sig", newline="") as stream:
        audit = {r["馆藏号"]: r for r in csv.DictReader(stream)}
    with (ROOT / "630-photos.csv").open(encoding="utf-8-sig", newline="") as stream:
        shot = next(r for r in csv.DictReader(stream) if r["照片编号"] == "291817")
    assert (shot["宽像素"], shot["高像素"]) == ("1482", "750")
    assert shot["SHA-256"] == "a4919a0b80e6504273fd21a33b1c2ec45cf07b64e64fc12fa6ca9332bef03a9d"

    def width(number):
        m = re.search(r"Largeur ([0-9,]+) cm", audit[number]["尺寸"])
        return float(m[1].replace(",", ".")) / 100

    scale = width("SSN 350")
    assert {width("SSN " + str(i)) for i in range(350, 356)} == {scale}
    plan = json.loads((ROOT.parent / "src/core/levels.json").read_text(encoding="utf-8"))
    room = next(r for r in plan["1"]["zones"] if r["id"] == "291817")
    outline, = room["poly"]
    assert outline[1] == outline[-1] == min(outline[1::2])
    size = (outline[-2] - outline[0]) * 0.65
    print(f"Plan {size:.3f} m between the north corners")
    # Back wall returns at y=280. Allow for the wide fluted corner trim.
    start, end = 86, 1388
    mid = (start + end) / 2
    readings = []
    for a, b in [(264, 417), (1058, 1211)]:
        nominal = wall(start, end, a, b, scale)
        span = [wall(start + i, end + j, a + k, b + l, scale)
                for i, j, k, l in product((-14, 14), (-14, 14), (-4, 4), (-4, 4))]
        print(f"Door {(a + b) * .5:.1f} px. Wall {nominal:.3f} m, "
              f"reading envelope {min(span):.3f}–{max(span):.3f} m, "
              f"centre offset {((a + b) / 2 - mid) * size / (end - start):+.3f} m")
        readings.extend(span)
    for label, n, a, b in [("Panel", "SSN 350", 264, 417), ("Table", "OA 5234", 547, 931)]:
        length = width(n)
        print(f"{label} {(b - a) / length:.1f} px/m, "
              f"reading envelope {(b - a - 8) / length:.1f}–{(b - a + 8) / length:.1f}")
    assert min(readings) <= size <= max(readings)


if __name__ == "__main__":
    report()


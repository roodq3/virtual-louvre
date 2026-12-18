"""Wall space beyond OA 8131, in two photographs of room 631.

Corners run clockwise from top left. Project the wall joint through an inverse
homography, with coordinates in the photographed tapestry's own plane.
"""
import csv
from itertools import product
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent

# Full uncropped images. Last pair is the joint beside the flower-vase hanging.
MEASUREMENTS = {
    "291818": (31, 12, 319, 56, 318, 359, 29, 369, 386, 359),
    "37213318": (6, 187, 327, 247, 328, 595, 8, 598, 412, 595),
}


def cross(a, b):
    return (a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0])


def dot(a, b):
    return sum(x*y for x, y in zip(a, b))


def gap(coordinates, width):
    tl, tr, br, bl, joint = [(x, y, 1) for x, y in zip(coordinates[::2], coordinates[1::2])]
    # Both side lines meet at the vertical vanishing point. The ratio of their
    # equations at the joint, normalised at the centre, is (x - 1) / x.
    centre = cross(cross(tl, br), cross(tr, bl))
    left, right = cross(bl, tl), cross(br, tr)
    ratio = -dot(right, joint)*dot(left, centre) / (dot(left, joint)*dot(right, centre))
    return width * ratio / (1 - ratio)


def report():
    with (ROOT / "631-audit.csv").open(encoding="utf-8-sig", newline="") as f:
        textile = next(r for r in csv.DictReader(f) if r["馆藏号"] == "OA 8131")
    widths = {float(s.replace(",", "."))/100 for s in re.findall(r"Longueur ([0-9,]+) cm", textile["尺寸"])}
    assert widths == {2.435, 2.45}
    width = max(widths)
    with (ROOT / "631-photos.csv").open(encoding="utf-8-sig", newline="") as f:
        photos = {r["照片编号"]: r for r in csv.DictReader(f)}
    results = []
    for key, coords in MEASUREMENTS.items():
        size = tuple(int(photos[key][k]) for k in ("宽像素", "高像素"))
        assert size == {"291818": (1261, 750), "37213318": (879, 1181)}[key]
        value = gap(coords, width)
        spread = [gap([p + q for p, q in zip(coords, errors)], size_m) for size_m in widths
                  for errors in product(*([(-2, 2)] * 8 + [(-4, 4)] * 2))]
        results.append((min(spread), max(spread)))
        print(f"{key} / {photos[key]['拍摄日期']}  {value:.3f} m  [{min(spread):.3f}, {max(spread):.3f}]")
    assert max(lo for lo, _ in results) < min(hi for _, hi in results)


if __name__ == "__main__":
    report()

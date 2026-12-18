"""Refit Salle-719_01.jpg with NumPy and SciPy. Distances are in metres.

Pixel coordinates refer to a 770 by 582 preview, before perspective correction.
The two floor landmarks are weaker constraints than the frame corners.
"""
from pathlib import Path
import json
from math import cos, sin
import numpy as np
from scipy.optimize import least_squares

root = Path(__file__).resolve().parents[1]
records = json.loads((root / "src/rooms/goya/goyaArt.json").read_text(encoding="utf-8"))
corners = [
    [(140, 230), (212, 234), (211, 329), (139, 331)],
    [(328, 246), (352, 240), (352, 326), (329, 320)],
    [(477, 220), (534, 209), (544, 343), (483, 336)],
    [(596, 189), (745, 153), (750, 375), (595, 352)],
]
assert [a["id"] for a in records[:4]] == [1578, 1579, 1580, 1581]


def residual(params, verbose=False):
    f, horizon, angle, x, z, eye, *mounts = params
    s, c = sin(angle), cos(angle)
    errors = [(f - 770 * 24 / 36) / 50, (horizon - 291) / 35, (eye - 1.6) / .13]

    def screen(a, b, y):
        depth = (x - a) * c + (z - b) * s
        return (385 + f * ((a - x) * s + (z - b) * c) / depth,
                horizon + f * (eye - y) / depth)

    for i, points in enumerate(corners):
        width, height = records[i]["frame"]
        offset, centre = mounts[2*i:2*i+2]
        for (dx, dy), (u, v) in zip([(-1, 1), (1, 1), (1, -1), (-1, -1)], points):
            a = offset + dx * width / 2 if i else .075
            b = .089 if i else offset - dx * width / 2
            p, q = screen(a, b, centre + dy * height / 2)
            errors.extend([(p - u) / 4, (q - v) / 4])
    for a, b, u, v in [(0, 0, 295, 359), (0, 4.6, 58, 375)]:
        p, q = screen(a, b, 0)
        errors.extend([(p - u) / 9, (q - v) / 12])
    if verbose:
        print("Largest single-axis corner residual in px", max(map(abs, errors[3:-4])) * 4)
        for u in [304, 396, 448]:
            slope = (u - 385) / f
            print("North wall at pixel", u, "x =", x - z * (c - slope * s) / (s + slope * c))
    return errors


if __name__ == "__main__":
    result = least_squares(residual, [514, 283, .48, 10, 3.5, 1.6, 2.3, 1.97,
                                      2.4, 1.92, 6.7, 1.91, 8.3, 1.94])
    assert result.success
    print("Focal (px), horizon (px), angle (rad), camera x, z, y", result.x[:6].round(4))
    for obj, pair in zip(records, result.x[6:].reshape(4, 2)):
        print(obj["inv"], "offset and centre height", *pair.round(3))
    residual(result.x, True)

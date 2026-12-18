"""Estimate the circular guard around the Pergamon vase from AD100459.

Usage: python research/rail340.py public/rooms/aigai340.jpg
Assume a level pinhole camera and coaxial horizontal rings. The two
tangents to the widest parallel of the vase set the distance scale.
"""
from hashlib import sha256
from math import atan, atan2, cos, degrees, sin, sqrt
from pathlib import Path
from statistics import median
import csv
import sys

assert sha256(Path(sys.argv[1]).read_bytes()).hexdigest() == '117787146c090f3893902928705afee602393a03310af60b361d3bd77923614b'
with Path(__file__).with_name('340-audit.csv').open(encoding='utf-8-sig') as stream:
    vase = next(r for r in csv.DictReader(stream) if r['ARK'] == 'cl010276707')
assert 'Diamètre 167 cm' in vase['尺寸']
# Two groups of horizontal lines read from cornices and inlaid floor borders.
# Approximate common horizon. The principal point is assumed central in x.
along = [(0, 1152, 818, 1072), (0, 1226, 419, 1175), (37, 30, 459, 144),
         (187, 89, 573, 189), (87, 124, 464, 215), (1635, 98, 2076, 339),
         (1679, 154, 2026, 334), (1329, 201, 1634, 318)]
across = [(1781, 1233, 2198, 1306), (1377, 1161, 1781, 1233),
          (1788, 1185, 2104, 1234), (1843, 1095, 2150, 1131),
          (1071, 1153, 1361, 1213), (1099, 1111, 1339, 1154)]
# Horizontal post centre, pixels at top and floor, choice of circle intersection.
posts = [(414, 1211, 1380, 1), (677, 1117, 1265, 1), (1068, 1102, 1243, 1),
         (1368, 1168, 1330, 1), (1271, 1275, 1490, -1), (657, 1299, 1535, -1)]

def estimate(horizon, centre=1100):
    def vanishing(lines):
        return median(x + (horizon - y) * (u - x) / (v - y) for x, y, u, v in lines)
    f = sqrt((vanishing(along) - centre) * (centre - vanishing(across)))
    def tangents(a, b):
        left, right = atan((a - centre) / f), atan((b - centre) / f)
        return sin((right - left) / 2), (left + right) / 2
    distance = .835 / tangents(626, 1222)[0]
    ratio, direction = tangents(403, 1398)
    radius = distance * ratio
    xc, zc = distance * sin(direction), distance * cos(direction)
    angles, heights = [], []
    for x, top, foot, side in posts:
        q = (x - centre) / f
        m = zc + q * xc
        z = (m + side * sqrt(m*m - (1 + q*q) * (distance**2 - radius**2))) / (1 + q*q)
        heights.append((foot - top) * z / f)
        angles.append(degrees(atan2(z - zc, q * z - xc)))
    spacing = [(a-b) % 360 for a,b in zip(angles,angles[1:] + angles[:1])]
    assert all(abs(g - 60) < 5 for g in spacing)
    print('Horizon', horizon, 'focal length (pixels)', round(f),
          'radius (m)', round(radius, 3), 'post height (m)', round(median(heights), 3))
    print('Heights', [round(a, 3) for a in heights], 'angular gaps', [round(a, 1) for a in spacing])

for level in [830, 850, 870]:
    estimate(level)

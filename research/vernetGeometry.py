"""Estimate the two long display cases in _MG_6562 from the photo and N 204.

Coordinates refer to the 1418 × 945 version of the 2200 × 1466 original.
The room origin is the inside northwest corner. Positive x is east and
positive z is south. The southwest floor junction is hidden by case 4.
"""
from pathlib import Path
import csv
import numpy as np

HERE = Path(__file__).resolve().parent
CENTER = np.array([709, 472.5])
# The transverse and longitudinal rails are the two orthogonal directions.
# Intersect their image lines at the level camera's assumed horizon.
RAILS = {
    'west': [(765, 291, 906, 325), (793, 921, 922, 852)],
    'south': [(396, 570, 758, 627), (400, 765, 785, 925), (402, 337, 761, 266)],
}
POINTS = {
    'case 1 SE': (398, 764), 'case 1 NE': (790, 925),
    'case 1 NW': (925, 850), 'case 1 SW': (530, 736),
    'case 4 NE': (1100, 751), 'case 4 NW': (1163, 718),
    'south wall case': (380, 690), 'west doorway': (1200, 625),
}


def unit(v):
    return v / np.linalg.norm(v)


def intersections():
    for direction, lines in RAILS.items():
        xs = [x + (472 - y) * (u - x) / (v - y) for x, y, u, v in lines]
        print(direction, 'estimated vanishing x', np.round(xs, 1))


def reconstruct(southwest=(846, 594), west=(1610, 472), south=(-300, 472)):
    with (HERE/'642-audit.csv').open(encoding='utf-8-sig', newline='') as file:
        ref = next(r for r in csv.DictReader(file) if r['ARK'] == 'cl010022872')
        assert ref['馆藏号'] == 'N 204' and ref['尺寸'].startswith('Hauteur 80 cm')
    focal = np.sqrt(-((west - CENTER) @ (south - CENTER)))

    def ray(pixel):
        return np.append(pixel - CENTER, focal)

    w = unit(ray(west))
    s = unit(ray(south))
    down = unit(np.cross(w, s))
    if down[1] < 0:
        down = -down

    def floor(pixel):
        v = ray(pixel)
        return np.array([v @ w, v @ s]) / (v @ down)

    def relative_height(pixel):
        v = ray(pixel)
        # Estimated point on the floor directly below the vertical stela.
        distance = np.linalg.norm(floor((518, 777)))
        return 1 - (v @ down) * distance / np.linalg.norm([v @ w, v @ s])

    foot = relative_height((518, 575))
    eye = .80 / (relative_height((518, 410)) - foot)
    corner = floor(southwest) * eye
    print('Focal length (px), eye and platform heights (m)', np.round([focal, eye, foot*eye], 3))
    result = {}
    for name, point in POINTS.items():
        x, z = floor(point) * eye
        result[name] = np.array([corner[0] - x, 8.97 + z - corner[1]])
        print(name, np.round(result[name], 3))
    return result


if __name__ == '__main__':
    intersections()
    a = reconstruct()
    print('Case 1 mean', np.mean([v for k, v in a.items() if k.startswith('case 1')], axis=0))
    print('Case 4 north edge midpoint', (a['case 4 NE'] + a['case 4 NW']) / 2)
    for dy in (-6, 6):
        b = reconstruct((846, 594+dy))
        print('Corner sensitivity in metres', np.round(b['case 1 NE'] - a['case 1 NE'], 3))


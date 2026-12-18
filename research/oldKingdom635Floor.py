"""Independent estimates for CD100846 in Room 635. No plan anchoring here.

The EXIF model is a Nikon D300, f = 20 mm. The nominal sensor width
(23.6 mm) is from https://www.nikonusa.com/p/d300/25432/overview .
Values describe the photographed installation only.
"""
from statistics import median
from itertools import product
from thinite634 import rows, index
from thinite634Floor import horizon

# Case 8: top, lower lip, metal base, two edges of the raised display slab.
# Ceiling, right reveals, and two edges of the cabinet holding E 15591.
EDGES = [
    (1469, 502, 1816, 311), (1468, 1140, 1817, 1416), (1466, 1180, 1815, 1460),
    (1567, 1038, 1922, 1196), (1568, 1146, 1925, 1388),
    (1248, 303, 1397, 0), (1402, 187, 1474, 74), (1311, 326, 1352, 264),
    (712, 85, 770, 204), (714, 119, 766, 223),
]
FOCAL = 2200 * 20 / 23.6
CASES = {'E 3023': (849, 964), 'E 15592': (1000, 872)}
SHAPES = {'E 15591': (.377, .525), 'E 6854': (.977, .48), 'N 45': (.76, .48),
          'E 10776': (.607, .21), 'E 3027': (.885, .285),
          'E 3023': (.537, .44), 'E 15592': (.528, .176)}


def main():
    points = rows('sightings', 635)
    measurements = index('selections', 635)
    assert len(points) == len(SHAPES)
    cx, cy = horizon(EDGES)
    print('Vanishing point', round(cx, 2), round(cy, 2), 'nominal focal pixels', round(FOCAL, 1))
    # Convert vertical pixel spans to approximate transverse scale. The
    # coordinates are relative to the centre line through the vanishing
    # point, with no rotation into a plan coordinate system.
    depth = {}
    levels = []
    for p in points:
        n = p['馆藏号']
        hh, ww = SHAPES[n]
        text = measurements[p['ARK']]['尺寸']
        for key, actual in [('Hauteur', hh), ('Largeur', ww)]:
            value = text.split(key + ' ')[1].split()[0].replace(',', '.')
            assert abs(float(value) / 100 - actual) < .0001
        x0, y0, x1, y1 = [int(p[k]) for k in ['左', '上', '右', '下']]
        span = y1 - y0
        metres = hh / span
        d = depth[n] = FOCAL * metres
        # Vary the span by ±4 pixels and effective focal length by ±5%.
        samples = [FOCAL * ratio * hh / (span + dy)
                   for ratio, dy in product([.95, 1.05], [-4, 4])]
        print(n, 'depth, sensitivity, lateral offset', tuple(
            round(u, 2) for u in [d, min(samples), max(samples), ((x0+x1)/2 - cx)*metres]))
        if n == 'E 15591':
            width_depth = FOCAL * ww / (x1-x0)
            print('Width cross-check', round(width_depth, 2))
            assert abs(d/width_depth - 1) < .055
        if n in CASES:
            x, y = CASES[n]
            levels.append((y-cy)*metres)
            print('Eye, bottom of object, offset from case base axis',
                  tuple(round(i, 3) for i in (levels[-1], (y-y1)*metres, ((x0+x1)/2-x)*metres)))
    print('Median eye height', round(median(levels), 3))
    assert abs(levels[0] - levels[1]) < .16
    order = ['E 15591', 'E 6854', 'N 45', 'E 10776', 'E 3027', 'E 3023', 'E 15592']
    assert sorted(depth, key=depth.get) == order


if __name__ == '__main__':
    main()

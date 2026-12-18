"""Cross-check Room 634 scale using CD201291 and the two views of E 11007.

Original pixels. A support visible in the gallery is excluded from the
collection dimensions. Distances are estimates relative to the 635 opening.
"""
from itertools import combinations, product
from statistics import median
import math
from thinite634 import index, rows

# Floor, partition and window edges identified on the 2200 x 1462 frame.
EDGES = [
    (610, 413, 0, 58), (47, 1460, 645, 1056), (357, 1000, 33, 1117),
    (84, 329, 327, 419), (1867, 362, 2075, 260), (234, 953, 35, 1004),
    (1877, 197, 2074, 59), (2074, 293, 1877, 383), (1886, 884, 2078, 923),
    (31, 1047, 208, 994), (278, 255, 411, 327), (2080, 1018, 2190, 1052),
    (1914, 933, 2008, 958), (1919, 816, 2008, 827),
]
FOCAL = 2200 * 17 / 36


def horizon(edges):
    lines = []
    for x1, y1, x2, y2 in edges:
        slope = (y2 - y1)/(x2 - x1)
        lines.append((slope, y1 - slope*x1))
    points = []
    for (a, b), (c, d) in combinations(lines, 2):
        if abs(a-c) < .55:
            continue
        x = (d-b)/(a-c)
        points.append((x, a*x+b))
    return tuple(map(median, zip(*points)))


def floor_contacts(cx, cy, eye):
    def ground(u, v):
        return (cx-u)*eye/(v-cy), FOCAL*eye/(v-cy)
    left = ground(893, 923)
    right = ground(1215, 923)
    x0, z0 = (left[0] + right[0])/2, left[1]
    def relative(u, v):
        x, z = ground(u, v)
        return round(x-x0, 3), round(z-z0, 3)
    return {
        'Opening width': round(left[0]-right[0], 3),
        'Camera': (round(-x0, 3), round(-z0, 3)),
        'Djet, near corner': relative(693, 1141),
        'Djet, far corner': relative(758, 1083),
        'Wall at case 5': relative(1365, 923),
    }


def main():
    records = index('selections')
    assert '143 cm' in records['cl010012035']['尺寸']
    assert '65,5 cm' in records['cl010012035']['尺寸']
    assert '48 cm' in records['cl010017400']['尺寸']
    assert '31 cm' in records['cl010017400']['尺寸']
    views = [v for v in rows('seen') if v['ARK'] == 'cl010012035']
    assert [int(p['图版宽像素']) for p in views] == [496, 752, 1077]
    assert all(int(p['图版高像素']) == 1500 for p in views)
    # The older view (#3) shows the stele without the long lower support.
    # Transfer the distance from the crown to the foot of the carved facade.
    frac = (998-164)/(1373-164)
    ratio = 1.43 * frac * (1484-12)/(601-12)
    seam = 1.43 * (1484-12)/(847-12)
    width = .655 * (1484-12)/392
    heights = [ratio, seam, width]
    print('Installed heights from carved facade, lower join, width:', [round(x, 3) for x in heights])
    assert max(heights)-min(heights) < .1
    # Treat the physical object and its support as separate heights.
    height = median(heights)
    cx, cy = horizon(EDGES)
    print('Vanishing point:', round(cx, 2), round(cy, 2))
    eye = height * (1141-cy)/(1141-521)
    secondary = median([58/.48, 38/.31])
    print('Eye height, Djet and case 5:', round(eye, 3), round((923-cy)/secondary, 3))
    print('Relative to the centre of the 635 threshold, east and south in metres')
    for name, pos in floor_contacts(cx, cy, eye).items():
        print(name, pos)
    samples = []
    for dx, dy, h in product([-12, 12], [-10, 10], heights):
        e = h * (1141-cy-dy)/(1141-521)
        samples.append(floor_contacts(cx+dx, cy+dy, e)['Djet, near corner'])
    print('Djet near corner sensitivity:', [(min(v), max(v)) for v in zip(*samples)])
    # The sight-line and relief dimensions leave a range for the base.
    # Do not interpret the full projected height as the height of the stele.
    assert math.isclose(eye, (923-cy)/secondary, abs_tol=.12)


if __name__ == '__main__':
    main()


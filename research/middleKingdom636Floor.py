"""Relative measurements in CD201308, 2200 x 1469, Nikon D750.

EXIF reports a 17 mm full-frame equivalent. No absolute palace coordinates
here. The horizontal axis is positive towards the window. Tall sculptures
supply an independent scale for the smaller, distant seated figure.
"""
from itertools import product
from math import hypot
from statistics import median
from thinite634 import index, rows
from thinite634Floor import horizon

# Two ceiling edges, left and right cases, lower partition, eastern reveal
# and window. All edges have a nominally common depth direction.
LINES = [
    (138, 0, 310, 166), (1765, 0, 1316, 371),
    (170, 389, 401, 494), (179, 1037, 399, 936),
    (1901, 468, 2094, 418), (1648, 531, 1774, 504),
    (1640, 934, 1753, 966), (176, 984, 396, 898),
    (411, 1105, 546, 998), (1334, 460, 1423, 409),
    (84, 1404, 515, 1047), (5, 95, 536, 460), (1666, 442, 1842, 382),
]
F = 2200 * 17 / 36
# Approximate contact with floor at depth of sculpture, excluding front lip.
FLOOR = {'E 10299': 1125, 'E 11937': 1044, 'E 26915': 959, 'E 12961': 861}
CROSS = {'E 10500': 'Longueur', 'E 10501': 'Diamètre'}


def measure(record, name):
    return float(record['尺寸'].split(name+' ')[1].split()[0].replace(',', '.')) / 100


def main():
    photo, = rows('photos', 636)
    assert (photo['照片编号'], photo['宽像素'], photo['高像素']) == ('CD201308', '2200', '1469')
    items = index('selections', 636)
    marks = rows('sightings', 636)
    assert len(marks) == 13
    cx, cy = horizon(LINES)
    print('Longitudinal vanishing point, focal pixels', round(cx, 2), round(cy, 2), round(F, 1))
    assert 860 < cx < 910 and 700 < cy < 740
    # Rotate the plan axes about the camera to allow for the yaw in this view.
    cos = F / hypot(F, 1100 - cx)
    sin = (1100 - cx) * cos / F
    eyes, scales = [], {}
    for m in marks:
        l, t, r, b = [int(m[k]) for k in ('左', '上', '右', '下')]
        n = m['馆藏号']
        record = items[m['ARK']]
        assert record['馆藏号'] == n
        if n == 'E 25685':
            # Its support is included in the visible region. Do not use
            # the region's width to calibrate the length of the sliding box.
            continue
        span = r-l if n in CROSS else b-t
        size = measure(record, CROSS.get(n, 'Hauteur'))
        s = scales[n] = size / span
        depth = F * s
        lateral = ((l+r)/2 - 1100) * s
        samples = [size * F * f / (span + dp) for f, dp in product([.95, 1.05], [-4, 4])]
        print(n, 'optical depth, sensitivity, right, forward', tuple(
            round(v, 2) for v in (depth, min(samples), max(samples),
                                  cos*lateral + sin*depth, cos*depth - sin*lateral)))
        if n in FLOOR:
            eyes.append(s * (FLOOR[n] - cy))
        if n == 'E 32564':
            queen = (b-t, size)
    assert len(eyes) == len(FLOOR)
    eye = median(eyes)
    print('Eye estimates, median', [round(v, 3) for v in eyes], round(eye, 3))
    assert max(eyes)-min(eyes) < .24
    # Three open-display seated statues. Compare the height inferred from
    # the visible white plinth against all three, before using its identity.
    span, actual = queen
    candidates = sorted((measure(v, 'Hauteur'), v['馆藏号']) for v in items.values()
                        if v['馆藏号'] in ('E 32564', 'N 17', 'E 12960'))
    estimates = [y * (span + ds) / (867 + dy - cy + dh) for y, ds, dy, dh in
                 product(eyes, [-4, 4], [-5, 5], [-10, 10])]
    print('Seated figure, height and sensitivity', tuple(
        round(v, 3) for v in (eye*span/(867-cy), min(estimates), max(estimates))), candidates)
    assert [(v, n) for v, n in candidates if min(estimates) <= v <= max(estimates)] == [(actual, 'E 32564')]
    # Flat horizontal objects give a cross-check on the upright relief in case 2.
    shelf = [scales[k] for k in ('E 10500', 'E 10501', 'E 11157 A')]
    assert max(shelf)/min(shelf) < 1.09
    print('Shelf scale (mm/pixel), predicted box length (px)',
          [round(s*1000, 2) for s in shelf],
          round(measure(items['cl010004690'], 'Longueur') / median(shelf), 1))


if __name__ == '__main__':
    main()

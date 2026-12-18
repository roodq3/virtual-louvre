"""Recheck longitudinal and transverse scales in CD201316.
The original photograph is 2200 x 1453. Coordinates picked at half scale
are doubled before use. This is a projective estimate relative to the
camera, without any assumption about which of the two doorways is shown.
"""
from itertools import product
from math import hypot, sqrt
from statistics import median
from thinite634 import index, rows

# Ceiling, lower wall, plinth and front case edges receding into the room.
LONG = (
    (0, 25, 316, 136), (0, 172, 316, 233),
    (0, 564, 105, 537), (215, 633, 324, 587),
    (197, 455, 321, 437), (195, 262, 316, 275),
    (962, 115, 989, 0), (1060, 554, 1099, 609),
    (1027, 469, 1061, 498), (1028, 254, 1060, 230),
)
# Independent transverse direction. Front of partition, cabinet edges,
# back wall and junction between ceiling and wall.
CROSS = (
    (318, 56, 515, 0), (625, 163, 960, 115),
    (372, 246, 568, 230), (407, 290, 565, 281),
    (0, 270, 197, 247), (861, 242, 1061, 227),
    (0, 431, 193, 454), (863, 484, 1058, 499),
    (370, 452, 592, 470), (783, 495, 857, 502),
)


def vanishing(lines, limit):
    slopes = []
    for u, v, x, y in lines:
        a = (y-v)/(x-u)
        slopes.append((a, 2*(y-a*x)))
    pts = []
    for (a, b), (c, d) in product(slopes, repeat=2):
        if a <= 0 or c >= 0 or a-c < limit:
            continue
        x = (d-b)/(a-c)
        pts.append((x, a*x+b))
    return tuple(map(median, zip(*pts)))


def main():
    plate, = rows('photos', 637)
    assert (plate['照片编号'], plate['宽像素'], plate['高像素']) == ('CD201316', '2200', '1453')
    records = index('selections', 637)
    points = rows('sightings', 637)
    assert len(records) == 23 and len(points) == 19
    x, y = vanishing(LONG, .6)
    u, v = vanishing(CROSS, .16)
    # Focal distance of a rectilinear image if its principal point is
    # at the centre and both sets of horizontal lines are perpendicular.
    f = sqrt(-((x-1100)*(u-1100) + (y-726.5)*(v-726.5)))
    exif = 2200 * 25 / 36
    print('Long and cross vanishing points', round(x), round(y), round(u), round(v))
    print('Focal pixels from orthogonality and uncropped EXIF', round(f), round(exif))
    cx = (x-1100)/f
    ca, sa = 1/hypot(1, cx), cx/hypot(1, cx)
    scales = {}
    for point in points:
        n = point['馆藏号']
        if n in {'E 4886', 'N 713', 'N 180', 'E 5351'}:
            # Exclude foreshortened bowls, a partly obscured stela and
            # a fragment with two different recorded heights.
            continue
        obs = records[point['ARK']]
        a, t, b, h = [int(point[k]) for k in ('左', '上', '右', '下')]
        assert obs['馆藏号'] == n
        height = float(obs['尺寸'].split('Hauteur ')[1].split()[0].replace(',', '.'))/100
        scale = height/(h-t)
        scales[n] = scale
        side = ((a+b)/2-1100)*scale
        depth = f*scale
        # Test a combined 4-pixel variation in the visible height and
        # let the focal distance range between the two estimates.
        limits = [height*l/(h-t+q) for l, q in product((f, exif), (-4, 4))]
        print(n, 'mm/px %.2f' % (scale*1000), 'lateral %.2f longitudinal %.2f' %
              (side*ca-depth*sa, side*sa+depth*ca),
              'optical depth %.2f [%.2f, %.2f]' % (depth, min(limits), max(limits)))
    assert len(scales) == 15
    # Compare the scale of two objects with the pierced handle jar
    # and of the diorite figures without assuming the same depth.
    assert abs(scales['N 56']/scales['N 1127']-1) < .06
    assert abs(scales['N 5404']/scales['E 5416']-1) < .13


if __name__ == '__main__':
    main()

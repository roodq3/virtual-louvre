"""Optical scale and the positions of objects visible in Louvre CD201327.

Endpoints in pixels of the 2200 x 1469 image. Coordinates are relative
to the lens. The forward axis follows the room, not the optical axis.
Corrected verticals and cropping mean EXIF is only a second estimate.
"""
from itertools import product
from math import atan, degrees, hypot, sqrt
from statistics import median
from thinite634 import rows, index


# Horizontal runs along and across the room. Do not mix edges of display
# cases with the wall data: the cases need not be parallel to the walls.
LONG = (
    (214, 0, 450, 117), (310, 0, 851, 272), (455, 0, 850, 226),
    (594, 305, 761, 369), (597, 452, 749, 495), (598, 560, 753, 592),
    (562, 922, 789, 867), (588, 915, 758, 876),
)
CROSS = (
    (855, 295, 2199, 117), (1215, 222, 1634, 149), (875, 342, 1090, 312),
    (1242, 382, 1612, 340), (1826, 409, 2189, 383), (857, 238, 2199, 7),
    (1643, 901, 2186, 927), (1293, 882, 1569, 894), (833, 869, 1200, 878),
)


def crossing(edges):
    lines = []
    for x, y, u, v in edges:
        m = (v-y)/(u-x)
        lines.append((m, y - m*x))
    samples = []
    for (a, b), (c, d) in product(lines, repeat=2):
        if a > 0 > c:
            x = (d-b)/(a-c)
            samples.append((x, a*x+b))
    return tuple(map(median, zip(*samples)))


def camera(x, top, bottom, height, focal, vanishing_x):
    # Height divided by image height is a local metric scale. This
    # assumes the two picked ends are vertically aligned in the room.
    scale = height/(bottom-top)
    depth, lateral = focal*scale, (x-1100)*scale
    run = (vanishing_x-1100)/focal
    length = hypot(1, run)
    return (lateral-run*depth)/length, (depth+run*lateral)/length


def main():
    room, = rows('photos', 640)
    assert (room['照片编号'], room['宽像素'], room['高像素']) == ('CD201327', '2200', '1469')
    art = index('selections', 640)
    points = index('sightings', 640)
    assert len(points) == 10 and len(art) == 21
    x, y = crossing(LONG)
    u, v = crossing(CROSS)
    f = sqrt(-((x-1100)*(u-1100)+(y-734.5)*(v-734.5)))
    nominal = 2200*19/36
    print('Long and cross vanishing points', round(x), round(y), round(u), round(v))
    print('Focal length in pixels', round(f), round(nominal))
    print('Off-axis angles', *(round(degrees(atan((x-1100)/fx)), 2) for fx in (f, nominal)))
    # Avoid treating the cropped painting or the partially occluded couple
    # as a ruler. Neither small head can be scaled reliably at this resolution.
    for ark, point in points.items():
        inv = point['馆藏号']
        work = art[ark]
        assert work['馆藏号'] == inv
        if inv in {'INV 6694', 'N 863', 'N 1594', 'E 11575'}:
            continue
        height = float(work['尺寸'].split('Hauteur ')[1].split()[0].replace(',', '.'))/100
        left, top, right, bottom = (int(point[k]) for k in ('左', '上', '右', '下'))
        mid = (left+right)*.5
        h = bottom-top
        sensitivity = [camera(mid, top, bottom+e, height, fx, x)
                       for fx, e in product((nominal, f), (-5, 5))]
        a, b = zip(*sensitivity)
        print(inv, 'mm/px %.3f, right %.2f to %.2f, forward %.2f to %.2f m' %
              (1000*height/h, min(a), max(a), min(b), max(b)))


if __name__ == '__main__':
    main()

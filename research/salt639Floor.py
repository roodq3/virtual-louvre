"""Projective measurements of Louvre room 639, _MG_9949.
All points on receding and vertical lines are recorded at half size.
The independent vanishing points give the tilt and effective focal length.
X increases to the right of the image, Z away from the photographer.
"""
from itertools import product
from math import atan, cos, degrees, sin, sqrt
from earlyNewKingdom637Floor import vanishing
from thinite634 import index, rows

# Long sides of ceiling and coffers, upper wall returns and cabinet rails.
DEPTH = (
    (156, 0, 278, 167), (190, 185, 221, 219),
    (22, 203, 126, 278), (113, 458, 168, 473),
    (906, 0, 795, 166), (885, 182, 850, 216),
    (1099, 152, 907, 285), (730, 523, 900, 471),
    (730, 516, 897, 458),
)
# Left and right sides of the canopy, cabinet glass and woodwork.
UP = (
    (343, 315, 323, 710), (381, 418, 367, 692),
    (226, 511, 211, 666), (170, 473, 145, 712),
    (731, 310, 752, 703), (690, 418, 714, 692),
    (896, 473, 925, 733), (943, 303, 967, 465),
)
CX, CY = 1100, 733


def project(x, top, bottom, height, focal, horizon):
    pitch = atan((horizon - CY) / focal)
    c, s = cos(pitch), sin(pitch)

    def slope(y):
        v = (y-CY) / focal
        return (s-c*v)/(c+s*v)

    # Both ends of a vertical edge are at the same forward distance.
    z = height / (slope(top) - slope(bottom))
    dx = z * (x-CX) / (focal*c + s*((top+bottom)/2-CY))
    return dx, z, z*slope(bottom)


def main():
    room, = rows('photos', 639)
    assert (room['照片编号'], room['宽像素'], room['高像素']) == ('_MG_9949', '2200', '1466')
    items = index('selections', 639)
    pins = rows('sightings', 639)
    assert len(items) == 61 and len(pins) == 5
    x, y = vanishing(DEPTH, .45)
    u, v = vanishing(UP, 9)
    f = sqrt(-((x-CX)*(u-CX)+(y-CY)*(v-CY)))
    nominal = 2200 * 24 / 36
    print('Depth and vertical vanishing points', round(x), round(y), round(u), round(v))
    print('Focal length, estimated and nominal', round(f), round(nominal))
    print('Upward tilt, degrees', *(round(degrees(atan((y-CY)/fx)), 2) for fx in (f, nominal)))
    for pin in pins:
        item = items[pin['ARK']]
        assert item['馆藏号'] == pin['馆藏号']
        if pin['馆藏号'] == 'N 125':
            # Lower edge outside the frame.
            assert int(pin['下']) == 1465
            continue
        left, top, right, bottom = (int(pin[k]) for k in ('左', '上', '右', '下'))
        height = float(item['尺寸'].split('Hauteur ')[1].split()[0].replace(',', '.'))/100
        middle = (left+right)/2
        offsets = project(middle, top, bottom, height, f, y)
        limits = [project(middle, top, bottom + e, height, fx, y)[1]
                  for fx, e in product((f, nominal), (-5, 5))]
        print(pin['馆藏号'], 'X %.2f, Z %.2f, base relative to eye %.2f, Z range %.2f to %.2f' %
              (*offsets, min(limits), max(limits)))


if __name__ == '__main__':
    main()

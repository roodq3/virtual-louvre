"""Reconstruct room 638 scales in the frame of AD100321.
Positive lateral distances run along the wall containing the doorway.
Labels left and right refer to the photograph, not compass bearings.
"""
from itertools import product
from math import hypot, sqrt
from statistics import median
from thinite634 import index, rows
from earlyNewKingdom637Floor import vanishing

# Shelf, base and upper rail edges at half the original resolution.
INTO = (
    (174, 211, 336, 240), (57, 234, 219, 256),
    (170, 484, 333, 469), (52, 470, 209, 461),
    (338, 292, 518, 312), (338, 436, 518, 426),
    (789, 273, 941, 319), (944, 261, 1008, 299),
    (940, 465, 1008, 444), (786, 457, 940, 438),
    (940, 598, 1003, 565),
)
ACROSS = (
    (57, 229, 174, 207), (53, 471, 169, 483),
    (51, 689, 177, 739), (790, 272, 943, 263),
    (786, 458, 940, 465), (786, 633, 931, 655),
    (490, 63, 736, 0), (715, 520, 771, 525),
)


def main():
    photo, = rows('photos', 638)
    assert (photo['照片编号'], photo['宽像素'], photo['高像素']) == ('AD100321', '2200', '1485')
    items = index('selections', 638)
    pins = rows('sightings', 638)
    assert len(items) == 22 and len(pins) == 7
    x, y = vanishing(INTO, .20)
    u, v = vanishing(ACROSS, .12)
    focal = sqrt(-((x-1100)*(u-1100) + (y-742.5)*(v-742.5)))
    nominal = 28 * 2200 / 36
    print('Vanishing points', round(x), round(y), round(u), round(v))
    print('Estimated focal lengths in pixels', round(focal), round(nominal))
    yaw = (x-1100)/focal
    c, s = 1/hypot(1, yaw), yaw/hypot(1, yaw)
    horizon = median((y, v))
    for r in pins:
        data = items[r['ARK']]
        inv = r['馆藏号']
        assert data['馆藏号'] == inv
        if inv in ('E 13482 ter', 'E 16672'):
            # Occlusion and the modern arrangement of four fragments
            # preclude using either photograph as a vertical ruler.
            continue
        l, t, a, b = (int(r[k]) for k in ('左', '上', '右', '下'))
        h = float(data['尺寸'].split('Hauteur ')[1].split()[0].replace(',', '.'))/100
        scale = h/(b-t)
        lateral, depth = (.5*(l+a)-1100)*scale, focal*scale
        limits = [h*f/(b-t+error) for f, error in product((nominal, focal), (-5, 5))]
        print(inv, 'scale %.2f mm/px, optical %.2f [%.2f, %.2f], axes %.2f %.2f' %
              (scale*1000, depth, min(limits), max(limits),
               lateral*c-depth*s, lateral*s+depth*c))
    # Feet for the near case and the rear tall stand. The floor in
    # front of the latter is fully visible at the base of the plinth.
    for name, a, b in [('case 1', 54, 690), ('case 1', 337, 684),
                       ('case 3', 787, 632), ('case 3', 932, 655),
                       ('bust', 714, 520), ('bust', 771, 525)]:
        depths = [height*f/(2*b-horizon) for f,height in product((nominal,focal), (1.50,1.68))]
        print(name, a*2, b*2, 'optical floor contacts [%.2f, %.2f]' % (min(depths),max(depths)))


if __name__ == '__main__':
    main()

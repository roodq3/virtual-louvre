"""Reconstruct the display island from the west-facing BO130018 frame.

All pixel observations refer to the 1100 px square half-scale image.
The photograph was cropped square. The EXIF 17 mm is not by itself an
effective focal length in these pixels. Use plan bounds and camera range.
"""
from math import isclose
from statistics import mean
from pathlib import Path
import csv


LINES = [
    (993,331,859,448), (190,0,264,156), (778,209,876,0),
    (377,856,320,901), (738,822,802,851), (153,513,214,548),
    (937,277,834,393), (194,393,36,238), (230,397,83,238),
    (990,344,943,384), (148,80,101,0), (190,430,0,267),
    (1004,297,854,436), (0,279,221,463), (220,466,0,283),
    (855,440,1007,300), (865,0,793,156), (302,923,351,881),
    (0,897,97,867), (110,401,60,363), (179,337,227,390)
]
# Image right is the north side of the room. Avoid using a plate or
# counter as a floor point unless the sight line reaches its foot.
FEET = {
    'south-east kerb': (190,986),
    'north-east kerb': (858,978),
    'south low wall, inner face': (227,985),
    'south case, east foot': (320,902),
    'south case, west foot': (377,856),
    'axial low wall, east end': (494,982),
    'axial narrow vitrine, west edge': (545,870),
    'north kerb, inner corner': (739,854),
}


def vanishing():
    line = [((y1-y0)/(x1-x0), y0-(y1-y0)/(x1-x0)*x0)
            for x0,y0,x1,y1 in LINES]
    m, b = [mean(values) for values in zip(*line)]
    x = -sum((a-m)*(c-b) for a,c in line)/sum((a-m)**2 for a,c in line)
    return x,m*x+b


def ground(camera=7.92, floor=819, arch=182):
    x0, y0 = vanishing()
    # Entrance width from the plan. The arch foot is behind its plinth.
    scale = arch / (3.2 * .65)
    eye, focal = (floor-y0)/scale, scale*camera
    centre_z = 4.94 + (532-x0)/scale
    def project(x,y):
        return (camera-focal*eye/(y-y0), centre_z-(x-x0)*eye/(y-y0))
    assert isclose(project(532,floor)[0],0.,abs_tol=.001)
    print('camera, floor, arch',camera,floor,arch,
          'estimated eye and focal',round(eye,2),round(focal,1))
    for key, xy in FEET.items():
        print(key,*(round(k,2) for k in project(*xy)))
    print('top of southern case', round(eye*(902-620)/(902-y0),2))


if __name__=='__main__':
    with (Path(__file__).parent/'647-audit.csv').open(encoding='utf-8-sig') as f:
        grisaille, = [r for r in csv.DictReader(f) if r['馆藏号']=='INV 8473']
    assert '0,65 m' in grisaille['尺寸']
    print('vanishing point',*(round(k,2) for k in vanishing()))
    print('scale check, small west panel (px/m)',round((541-490)/.65,1))
    ground()
    ground(7.25,815,189)
    ground(8.55,824,175)

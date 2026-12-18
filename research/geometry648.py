"""Estimate cabinet feet in AD100387. Use coordinates of a 850 x 632
thumbnail. x increases eastwards, z southwards from the NW room corner.
No estimated values from this file are catalogue dimensions.
"""
from statistics import mean

WIDTH = (785.7-765.5)*.65
DEPTH = (351.7-337.9)*.65
PORTAL = 3.2*.65
AXIS = (345.5-337.9)*.65

# Lines parallel to the long walls or to the long sides of the cabinets.
LINES = [
    (0, 16, 180, 165), (0, 179, 142, 239), (43, 207, 144, 248),
    (4, 46, 123, 132), (29, 92, 116, 157), (39, 516, 132, 476),
    (137, 0, 208, 99), (718, 0, 608, 149), (850, 17, 641, 177),
    (849, 60, 660, 189), (848, 152, 636, 252),
    (763, 193, 636, 254), (774, 511, 678, 477),
    (637, 600, 546, 500), (179, 598, 229, 552),
    (194, 290, 243, 306), (630, 289, 577, 308),
]
FEET = {
    'NW western kerb': (165,600), 'NW eastern foot': (241,535),
    'NE western foot': (260,530), 'NE eastern foot': (293,498),
    'SW western kerb': (653,600), 'SW eastern foot': (596,535),
    'SE western foot': (572,528), 'SE eastern foot': (550,498),
    '20 western end of plinth': (436,602), 'axial west foot': (407,503),
    'north low wall inner end': (398,602),
}


def parallel(lines):
    ab = [((y1-y0)/(x1-x0), (y0*x1-y1*x0)/(x1-x0)) for x0,y0,x1,y1 in lines]
    m,b = (mean(q) for q in zip(*ab))
    x = -sum((s-m)*(k-b) for s,k in ab)/sum((s-m)**2 for s,_ in ab)
    return x,m*x+b


def ground(camera, base, opening):
    x0,y0 = parallel(LINES)
    scale = opening/PORTAL
    focal = scale*(WIDTH-camera)
    eye = (base-y0)/scale
    z0 = AXIS-(420-x0)/scale

    def project(x,y):
        offset = eye/(y-y0)
        return camera+focal*offset,z0+(x-x0)*offset

    print('camera and scale', camera, round(scale,2), 'eye', round(eye,2))
    for key,point in FEET.items():
        print(key,*(round(v,2) for v in project(*point)))
    print('height of west cabinet top',round(eye*(600-290)/(600-y0),2))
    # The legs and body of CA 623 span about 42 pixels. 20 is the
    # isolated glass enclosure on the east end of its plinth.
    print('CA 623 implied x', round(camera+focal*.305/42,2))


if __name__ == '__main__':
    print('width and depth, arch centre', WIDTH, DEPTH, AXIS)
    print('vanishing point', parallel(LINES))
    ground(.0,454,138)
    ground(-.65,450,144)
    ground(.65,458,134)

"""Reconstruct the axes of the three front cases from CD201287, in metres.

The doorway edges and case outlines refer to the original 2200 x 1428 JPEG.
X points to plan east (viewer left). Z points south from the camera. The
photograph constrains relative, not surveyed, coordinates.
"""
from itertools import combinations, product
from statistics import median, mean
import math
from naqada633 import rows

# Edges parallel to the depth axis. Six top lights on cases 2 and 3,
# two shelf lines, plinths and glazing, and the edges of the door reveal.
EDGES = [
    (48,540,191,560), (1874,557,2014,537), (2065,557,2198,538),
    (258,543,385,560), (1683,555,1787,535), (476,540,577,560),
    (586,836,672,812), (587,600,670,615),
    (43,1046,118,1021), (1675,1015,1741,1053),
    (953,560,1005,605), (955,844,1003,796),
    (1649,1017,1706,1051), (557,1122,609,1083),
    (1658,1093,1708,1128), (523,1039,575,1009),
]
FOCAL = 17 * 2200 / 36
CONTACTS = {
    '3 near outer': (15,1122), '3 near inner': (557,1122), '3 far inner': (609,1083),
    '2 near inner': (1708,1130), '2 far inner': (1658,1093),
    '1 near left': (1018,995), '1 near right': (1221,995),
    '634 left': (936,912), '634 right': (1300,912),
}


def convergence(edges):
    rays, hits = [], []
    for x, y, u, v in edges:
        slope = (v-y)/(u-x)
        rays.append((slope, y-slope*x))
    for (m,a), (n,b) in combinations(rays, 2):
        if abs(m-n) < .45:
            continue
        x = (b-a)/(m-n)
        hits.append((x,m*x+a))
    return len(hits), tuple(map(median, zip(*hits)))


def solve(cx, cy, scale):
    # Assume the reference objects cluster near the centre planes of the
    # shallow cases. Image height above the horizon is proportional to 1/Z.
    h = (mean(CONTACTS[k][1] for k in ('3 near inner','3 far inner',
                                       '2 near inner','2 far inner'))-cy)/scale
    def ground(u, v):
        return h*(cx-u)/(v-cy), FOCAL*h/(v-cy)
    p = {k: ground(*pixel) for k, pixel in CONTACTS.items()}
    distance = p['1 near left'][1] - mean(p[k][1] for k in ('3 near inner', '2 near inner'))
    return p, h, distance


def check():
    room, = rows('photos')
    assert room['照片编号'] == 'CD201287' and (room['宽像素'], room['高像素']) == ('2200','1428')
    count, (x,y) = convergence(EDGES)
    assert count == 69 and abs(x-1108)<.1 and abs(y-689.74)<.1
    subset = [convergence(EDGES[:i]+EDGES[i+1:])[1] for i in range(len(EDGES))]
    delta = max(abs(u-x) for u,v in subset), max(abs(v-y) for u,v in subset)
    assert delta[0] < 3 and delta[1] < 1
    print('Intersections, median, max change dropping one edge:', count, (x,y), delta)
    ref = median([83/.32, 67/.265, 104/.405, 62/.24])
    p, h, distance = solve(x, y, ref)
    print('Camera height, front plane difference:', round(h,3), round(distance,3))
    for key, (u,v) in p.items():
        print(key, round(u,3), round(v,3))
    for case in [2,3]:
        near, far = p[f'{case} near inner'], p[f'{case} far inner']
        assert abs(near[0] - far[0]) < .02
        print('Side length', case, round(math.dist(near, far),3))
    opening = math.dist(p['634 left'], p['634 right'])
    print('Clear width vs plan span:', round(opening,3), round((925.9-921.1)*.65,3))
    assert 2.5 < opening < 2.8
    # Perturb horizon and object plane scale. Excludes camera calibration,
    # bevelled edges, uncertain foreground depth and photo retouching.
    limits = [solve(x, yy, scale)[2] for yy,scale in product((y-10, y+10), (250,265))]
    print('Depth sensitivity:', round(min(limits),3), round(max(limits),3))
    assert 1.37 < min(limits) < distance < max(limits) < 1.85


if __name__ == '__main__':
    check()

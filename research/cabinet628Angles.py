"""Approximate returns of the three glass fronts seen in OO140369.
Read top-left, bottom-left, top-right, bottom-right from the uncropped 2200x1499 image.
Units are the width of the middle aperture. Z increases towards the photographer.
"""
from math import atan2, degrees, hypot
from statistics import median
from random import Random
from pathlib import Path
from PIL import Image

fronts = [
    ((237,169), (230,1372), (676,281), (672,1318)),  # later 7
    ((903,310), (901,1304), (1272,311), (1271,1303)),  # later 1
    ((1498,285), (1500,1318), (1937,181), (1943,1371)), # later 3
]


def geometry(focal, center, fronts):
    def point(top, bottom):
        h = bottom[1]-top[1]
        x = (top[0]+bottom[0])*.5
        # For parallel verticals of one common height, projected height is
        # proportional to inverse camera depth. No need to guess a vertical shift.
        return (x-center)/h, -focal/h
    lines = [(point(t,b),point(u,v)) for t,b,u,v in fronts]
    l,r=lines[1]
    cx=(l[0]+r[0])*.5
    cz=(l[1]+r[1])*.5
    scale=hypot(r[1]-l[1],r[0]-l[0])
    axis=degrees(atan2(r[1]-l[1],r[0]-l[0]))
    for p,q in lines:
        x=((p[0]+q[0])*.5-cx)/scale
        z=((p[1]+q[1])*.5-cz)/scale
        width=hypot(q[1]-p[1],q[0]-p[0])/scale
        angle=degrees(atan2(q[1]-p[1],q[0]-p[0]))-axis
        yield x,z,width,angle


def study(path):
    im=Image.open(path)
    ex=im.getexif().get_ifd(34665)
    assert im.size==(2200,1499) and ex[41989]==24
    nominal=24*im.width/36
    sample=list(geometry(nominal,1100,fronts))
    print('case, x, z, width relative to central opening, angle')
    for key,values in zip([7,1,3],sample):
        print(key,*[round(v,4)for v in values])
    rng=Random(628)
    simulations=[]
    for _ in range(5000):
        alt=[[tuple(v+rng.uniform(-4,4) for v in p)for p in a]for a in fronts]
        simulations.append(list(geometry(nominal*rng.uniform(.925,1.075),1100+rng.uniform(-30,30),alt)))
    for i in (0,2):
        print('case', [7,1,3][i], 'sensitivity to shifts and uncertain cropping')
        for j,name in enumerate(('x','z','width','angle')):
            a=[values[i][j] for values in simulations]
            print(name, *map(lambda n:round(n,3),[min(a),median(a),max(a)]))


if __name__=='__main__':
    import sys
    study(Path(sys.argv[1]))


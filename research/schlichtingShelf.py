"""Room 623 case 8. Relative coordinates on the plane of the hanging plates.

The glass shelf is forward of that plane. Coordinates for objects on it
are projections, not surveys. Never associate individual Rohan numbers
with the four upper positions visible in the installation photograph.
"""
from hashlib import sha256
import csv
import io
from itertools import product
from math import sqrt
from pathlib import Path
from statistics import median
import sys

from checkSchlichting import rows

here = Path(__file__).resolve().parent
# Horizontal edges on the 950 x 500 museum photograph 291810.
edges = [(745, 786), (745, 786), (744, 786), (840, 896), (841, 897), (839, 896)]


def project():
    ref, = [r for r in rows('references') if r['编号'] == '291810']
    assert sha256((here / ref['存放位置']).read_bytes()).hexdigest() == ref['SHA-256']
    assert (ref['宽像素'], ref['高像素']) == ('950', '500')
    scales = rows('8-scale')
    assert [r['部位'] for r in scales] == ['左上','左中','左下','右上','右中','右下']
    # The derivative of a one-dimensional perspective projection is
    # proportional to the square of a linear function of image position.
    # Fit that linear function to the square roots of horizontal plate
    # scales at each column. Vertical scales vary linearly with image x.
    anchors = [median((a+b)/2 for a,b in col) for col in [edges[:3], edges[3:]]]
    def column(side, offset):
        h, v = [], []
        for i in range(3*side,3*side+3):
            r = scales[i]
            lo, hi = [float(r[k]) for k in ('直径下界厘米','直径上界厘米')]
            dia = (lo+hi)/2 - offset*(hi-lo)/2
            h.append(sqrt((edges[i][1]-edges[i][0]+4*offset)/dia))
            v.append((int(r['下缘Y'])-int(r['上缘Y'])+4*offset)/dia)
        return median(h), median(v)
    table = {(side,e):column(side,e) for side in range(2) for e in (-1,0,1)}
    def interpolate(x,l,r,axis):
        t = (x-anchors[0])/(anchors[1]-anchors[0])
        return (1-t)*table[0,l][axis]+t*table[1,r][axis]
    def dx(x0,x1,l,r):
        return (x1-x0)/(interpolate(x0,l,r,0)*interpolate(x1,l,r,0))
    def distance(a,b):
        return dx(a,b,0,0), [dx(a+i,b+j,l,r) for i,j,l,r in product((-2,2),(-2,2),(-1,1),(-1,1))]
    def height(x,y0,y1):
        return ((y1-y0)/interpolate(x,0,0,1),
                [(y1-y0+d)/interpolate(x+i,l,r,1)
                 for d,i,l,r in product((-4,4),(-2,2),(-1,1),(-1,1))])
    out=io.StringIO(newline='')
    write=csv.writer(out).writerow
    write(['取点','读数像素','项目','中值厘米','低值厘米','高值厘米'])
    def point(label,raw,kind,pair):
        v,limits=pair
        assert min(limits)<v<max(limits)
        write([label,raw,kind,*[round(f,2) for f in (v,min(limits),max(limits))]])
    for i,(r,(a,b)) in enumerate(zip(scales,edges)):
        # Midpoints of projected bounding boxes. These are not exact
        # projective centres. Shelf edge measured below the same column.
        x=(a+b)/2
        y=(int(r['上缘Y'])+int(r['下缘Y']))/2
        sy=271 if i<3 else 279
        point(r['部位'],(a,b),'相对横板中央雕像的水平投影',distance(805,x))
        point(r['部位'],(x,y,sy),'盘心高出横板',height(x,y,sy))
    point('两列餐盘',tuple(anchors),'列中心间距',distance(*anchors))
    points = {r['画面位置']:r for r in rows('landmarks') if r['柜号']=='8'}
    for k,u,v in [('横板左端',217,271),('横板中央',215,274),('横板右端',213,278)]:
        r=points[k]
        x=int(r['横纵像素（自左上）'].split(',')[0])
        if x!=805:
            point(k,(805,x),'相对横板中央雕像的水平投影',distance(805,x))
        point(k,(x,u,v),'按背墙比例估计的轮廓高度',height(x,u,v))
    path=here/'623-8-projection.csv'
    data=out.getvalue().encode('utf-8-sig')
    if '--write' in sys.argv:
        path.write_bytes(data)
    assert path.read_bytes()==data
    print('Case 8. Two horizontal scales, six plate positions and three silhouettes checked.')


if __name__=='__main__':
    project()

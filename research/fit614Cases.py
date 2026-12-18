"""Map the two visible glass panels and their eight lit windows.

Match the four corners of the entire glazed portion in both photographs,
then check on the window corners (which were not used to fit the map).
This is a registration of planes, not an identification of their contents.
"""
from pathlib import Path
from io import StringIO
import argparse
import csv
import numpy as np
from fitLouisXV614 import fit, rotation

here = Path(__file__).resolve().parent
# Top left, top right, bottom right, bottom left, as seen by the visitor.
# Each pair is measured on the official view (950x500) then on the
# 2019 view by Tangopaso (960x720). Glare makes some edges uncertain.
left = [
    ('玻璃', [150,113,286,123,286,379,150,389], [64,182,262,209,261,468,69,501]),
    ('上方', [151,163,206,165,206,220,151,218], [109,245,175,251,175,309,108,308]),
    ('外侧', [150,238,175,238,175,286,150,286], [105,330,140,330,140,380,105,382]),
    ('内侧', [225,153,254,156,254,259,225,261], [195,239,229,243,229,347,193,350]),
    ('下方', [195,276,260,276,260,316,195,317], [162,370,234,368,234,407,162,414]),
]
right = [
    ('玻璃', [673,122,815,111,815,388,673,378], [641,222,832,208,824,486,635,464]),
    ('上方', [755,164,808,161,808,213,755,214], [730,263,791,262,790,313,729,313]),
    ('外侧', [784,235,811,234,811,284,784,285], [760,333,793,334,792,383,759,381]),
    ('内侧', [704,155,737,153,737,265,704,264], [673,254,710,252,708,361,672,359]),
    ('下方', [700,274,764,276,764,317,700,316], [666,370,737,373,736,412,665,406]),
]


def homography(a,b):
    system = []
    for (x,y),(u,v) in zip(a,b):
        system.extend([[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]])
    return np.r_[np.linalg.solve(system,b.ravel()),1.].reshape(3,3)


def panels():
    focal=6.1*960/(.293*25.4)
    p,_,pts=fit(focal)
    rot=rotation(*p[3:6])
    rows=[['画面侧','分格','2014年像素四角','2019年像素四角','平面变换均方根像素',
           '中心右向米','中心离地米','中心离墙米','宽米','高米']]
    for name,parts,start,end in [('左',left,2,3),('右',right,4,5)]:
        tangent=pts[end]-pts[start]
        normal=np.cross(tangent,[0,1,0])
        def intersect(u,v):
            ray=rot.T @ [(u-480)/focal,(v-360)/focal,1.]
            return p[:3]+ray*(normal@(pts[start]-p[:3]))/(normal@ray)
        total=[]
        for i,(label,old,new) in enumerate(parts):
            a,b=(np.array(c).reshape(4,2) for c in [old,new])
            if not i:
                transform=homography(a,b)
            v=np.c_[a,np.ones(4)]@transform.T
            diff=b-v[:,:2]/v[:,2,None]
            if i:
                total.extend(diff.ravel())
            corners=np.array([intersect(*c) for c in b])
            centre=corners.mean(axis=0)
            edges=np.linalg.norm(corners-np.roll(corners,1,axis=0),axis=1)
            height,width=(np.mean(edges[j::2]) for j in [0,1])
            assert width>0 and height>0 and centre[1]>0
            rows.append([name,label,*[' '.join(map(str,c)) for c in (old,new)],
                         *[round(k,3) for k in (np.sqrt(np.mean(diff**2)), *centre, width,height)]])
        print(name, 'window registration RMS %.2f px'%np.sqrt(np.mean(np.square(total))))
    return rows


if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('--write',action='store_true')
    opt=cli.parse_args()
    stream=StringIO()
    csv.writer(stream).writerows(panels())
    data=stream.getvalue().encode('utf-8-sig')
    path=here/'614-glass.csv'
    if opt.write:
        path.write_bytes(data)
    assert path.read_bytes()==data

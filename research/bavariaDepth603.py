"""Estimate furniture positions independently of the tapestry homography.
The marks are in the 1280 x 960 survey print, Wikimedia Commons 68365358.
Requires NumPy and SciPy, no network access or image downloads.
"""
from argparse import ArgumentParser
from itertools import product
import re
import numpy as np
from scipy.spatial.transform import Rotation
from scipy.optimize import least_squares
from bavaria603 import books, desks, central, left, right, tapestries, export, table

# Canon PowerShot G15. The original JPEG has width 2816, EXIF
# FocalPlaneXResolution 2816000/293 pixels/inch and FocalLength 6100/1000 mm.
FOCAL = 1280 * 6.1 / (0.293 * 25.4)
AUDIT = {r['馆藏号']: r['尺寸'] for r in table('603-audit.csv')}


def metres(inv, axis):
    token = re.search(axis + r' ([\d,]+) cm', AUDIT[inv])
    return float(token[1].replace(',', '.')) / 100


def fit_camera(focal):
    intrinsic = np.array([[focal, 0, 640], [0, focal, 480], [0, 0, 1]])
    pixels = np.array([tapestries[inv] for inv in (left, central, right)]).reshape(-1, 2)

    def projector(theta):
        matrix = intrinsic @ Rotation.from_rotvec(theta[:3]).as_matrix()
        centre = theta[3:6]

        def pixel(points):
            q = (np.array(points)-centre) @ matrix.T
            assert (q[:, 2] > 0).all()
            return q[:, :2]/q[:, 2:]

        return pixel

    # Fix the central lower-left corner at (0,0,0). Solve the two other
    # mounting positions with all four corners of all three textiles.
    def residual(theta):
        points = []
        for inv, (x, y) in [(left, theta[6:8]), (central, (0., 0.)), (right, theta[8:10])]:
            w, h = metres(inv, 'Longueur'), metres(inv, 'Hauteur')
            points.extend([(x,y+h,0), (x+w,y+h,0), (x+w,y,0), (x,y,0)])
        return (projector(theta)(points)-pixels).ravel()

    result = least_squares(residual, [2.79,0,-1.27, 8,1.7,7, -2.89,0, 3.54,0])
    assert result.success and result.x[5] > 0
    return projector(result.x), np.sqrt(np.mean(result.fun**2)), result.x[3:6]


# Top corners in order: front left, front right, rear right, rear left.
# Missing corners deliberately omitted. Both desks run into the room.
models = [
    ('左柜', books, [(467,652),(542,655),(570,652),None], (-1.5,.27)),
    ('右柜', books, [(925,665),(1128,671),(1150,666),(962,661)], (4.7,.22)),
    ('靠墙桌', 'OA 5049', [(598,686),(759,694),(827,686),(679,681)], (1.68,.39)),
    ('近书桌', desks, [(262,766),(351,784),(638,741),(549,729)], (2.6,3.4)),
    ('远书桌', desks, [None,None,(294,726),(241,716)], (.88,3.4)),
]


def fit_top(project, inv, marks, seed, drop, podium, desk):
    w, d, h = (metres(inv, axis) for axis in ('Largeur', 'Profondeur', 'Hauteur'))
    if desk:
        w, d, h = d, w, h+podium
    y = h-drop
    index = [i for i,p in enumerate(marks) if p is not None]
    measured = np.array([marks[i] for i in index])

    def loss(p):
        x,z = p
        top = [(x-w/2,y,z+d/2), (x+w/2,y,z+d/2), (x+w/2,y,z-d/2), (x-w/2,y,z-d/2)]
        return (project(top)[index]-measured).ravel()

    # Keep the back edge in front of the wall even when an unconstrained
    # least-squares fit would place it on the far side of the tapestry.
    result = least_squares(loss, seed, bounds=([-6,d/2],[6,5.9]))
    assert result.success
    return *result.x, np.sqrt(np.mean(result.fun**2)), result.x[1]-d/2


def run(write):
    optics = {factor: fit_camera(FOCAL*factor) for factor in [1.,.97,1.03]}
    _, error, camera = optics[1.]
    assert 2 < error < 3
    rows = [['陈设','候选编号','台面角点像素','可见角数','标称横坐标米','标称纵深米',
             '投影均方根差像素','横坐标下限米','横坐标上限米','纵深下限米','纵深上限米','触及后墙约束的次数','试算次数']]
    for name, ids, corners, seed in models:
        is_desk = ids == desks
        variants = list(product(ids.split(' | '), optics, [1.22,1.15,1.30], [.1,0,.15] if is_desk else [0]))
        results = np.array([fit_top(optics[m][0], inv, corners, seed, drop, platform, is_desk)
                            for inv,m,drop,platform in variants])
        centre = np.median([r for v,r in zip(variants,results)
                            if v[1:] == (1.,1.22,.1 if is_desk else 0)],axis=0)
        x,z = results[:,:2].T
        assert (z>0).all() and max(x)-min(x) < 3
        marks = ' | '.join(str(k) if k else '不取样' for k in corners)
        rows.append([name,ids,marks,sum(k is not None for k in corners),
                     *(f'{v:.3f}' for v in [*centre[:3],min(x),max(x),min(z),max(z)]),
                     int(np.count_nonzero(results[:,3]<.001)),len(results)])
    export('603-depth.csv',rows,write)
    print(f'603: focal {FOCAL:.2f} px, wall residual {error:.2f} px, relative eye {camera.round(3)}')
    print(len(models),'furniture footprints,',sum(r[-1] for r in rows[1:]),'trial fits')


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--write', action='store_true')
    run(parser.parse_args().write)

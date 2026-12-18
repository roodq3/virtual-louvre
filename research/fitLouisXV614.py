"""Rectify the end wall in Tangopaso's 8 February 2019 gallery view.
The cabinet corners are intersections of viewing rays with the floor.
No assumption about north/south, identity or numbering of the cases.
"""
import argparse
import csv
from hashlib import sha256
from io import StringIO
from pathlib import Path
from math import sin, cos, hypot
import numpy as np
from scipy.optimize import least_squares

here = Path(__file__).resolve().parent
photos = {
    '77243226.jpg': 'ee5b644e4f3060d8012da343d98758b6a5fbcd73afc3d2008226cdb354014a9a',
    '77243226-full.jpg': '299e9ddce833b276556c06d47f2657190d45c79c240d4c1397cb4b76526c9fe5',
    'cl010061955.jpg': '076b67f198600c9b332373114949a773d165ea3cb6c316f875cc35fa1c4a5861'
}
# Corners on the frame, canvas, and the foot of the wall below.
# Units in metres, origin under INV 8174. Positive z is toward the camera.
marks = [
    ('框左上', -.93, 1.1675, 312, 163),
    ('框右上', .93, 1.1675, 511, 170),
    ('框右下', .93, -1.1675, 505, 415),
    ('框左下', -.93, -1.1675, 310, 418),
    ('画左上', -.73, .98, 334, 187),
    ('画右上', .73, .98, 488, 191),
    ('画右下', .73, -.98, 484, 395),
    ('画左下', -.73, -.98, 332, 394),
    ('踢脚线', 0, None, 407, 485),
]
floor = [
    ('左栏柱', 335, 504), ('右栏柱', 502, 503),
    ('左柜近端', 19, 715), ('左柜远端', 286, 610),
    ('右柜远端', 604, 590), ('右柜近端', 864, 664)
]


def rotation(yaw, pitch, roll):
    r1 = [[cos(yaw), 0, sin(yaw)], [0, 1, 0], [sin(yaw), 0, -cos(yaw)]]
    r2 = [[1, 0, 0], [0, cos(pitch), -sin(pitch)], [0, sin(pitch), cos(pitch)]]
    r3 = [[cos(roll), sin(roll), 0], [sin(roll), -cos(roll), 0], [0, 0, 1]]
    return np.array(r3) @ r2 @ r1


def fit(focus):
    def offsets(p):
        a = rotation(*p[3:6])
        for _, x, y, u, v in marks:
            point = [x, 0 if y is None else p[6]+y, 0]
            i, j, k = a @ (point-p[:3])
            yield focus * i/k + 480-u
            yield focus * j/k + 360-v

    # Camera upright to within a few degrees. The oblique and partly
    # clipped frame corners are less precise than a measured drawing.
    def loss(p):
        return [*offsets(p), p[3]/.06, p[5]/.018]

    result = least_squares(loss, [.3, 1.5, 7.4, .05, -.06, 0, 1.84])
    assert result.success
    p = result.x
    err = np.sqrt(np.mean(np.square(list(offsets(p)))))
    a = rotation(*p[3:6])
    def floor_point(u,v):
        ray = a.T @ np.array([(u-480)/focus, (v-360)/focus, 1.])
        return p[:3] - ray * p[1]/ray[1]
    points = [floor_point(u,v) for _,u,v in floor]
    return p, err, points


def report():
    with (here/'614-audit.csv').open(encoding='utf-8-sig') as f:
        work = next(x for x in csv.DictReader(f) if x['ARK']=='cl010061955')
    assert work['馆藏号']=='INV 8174'
    for d in ['1,96 m', '1,46 m', '1,86 m', '2,335 m']:
        assert d in work['尺寸']
    rows = [['焦距像素','画心高度米','相机离墙米','像素均方根','读点','横像素','纵像素','右向米','距墙米']]
    # EXIF 6.1 mm, 2816 px across 0.293 inches. The second focal
    # estimate comes from two G15 views at the same setting in 613.
    for focus in [6.1*960/(.293*25.4),838.249,750.,880.]:
        p, err, pts = fit(focus)
        assert 0 < err < 4
        assert min(pt[2] for pt in pts)>0
        print('f=%.1f, RMS %.3f px, centre %.3f m, inner corners %.3f m apart' %
              (focus,err,p[6],hypot(*(pts[3]-pts[4])[[0,2]])))
        for (name,u,v),(x,_,z) in zip(floor,pts):
            rows.append([round(focus,3), round(p[6],3), round(p[2],3), round(err,3),
                         name,u,v,round(x,3),round(z,3)])
    return rows


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('--photos', type=Path)
    cli.add_argument('--write', action='store_true')
    opt = cli.parse_args()
    if opt.photos:
        for name, digest in photos.items():
            assert sha256((opt.photos/name).read_bytes()).hexdigest() == digest, name
    stream = StringIO()
    csv.writer(stream).writerows(report())
    data = stream.getvalue().encode('utf-8-sig')
    target = here/'614-walls.csv'
    if opt.write:
        target.write_bytes(data)
    assert target.read_bytes()==data

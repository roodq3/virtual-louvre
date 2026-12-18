"""Room 601. Joint resection of two views of the same casket, 11 seconds apart.

Photo A is the wall of the arms, photo B the large audience tapestry.
Use a local right-handed coordinate system. The origin is the foot of the
window wall at B, X is along B to the right, Y is up, Z points towards A.
No point in this script is a surveyed coordinate or an installation instruction.
All input measurements are on the 960 x 720 Commons renditions.
"""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path

import cv2
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
from cressent604 import export, table

# Canon PowerShot G15. Sensor resolution in px/in from EXIF, focal length in mm.
FOCAL = 960 * 6.1 * 9610.921501706485 / (2816 * 25.4)
ORIGINALS = {
    '78729180': '3efcc12537459fb44c142e0658b7ecf1b11ad39fd69c767507cd739c92feafc9',
    '78729201': 'f510f3e91922428deba9cfa3e26a23bb6856120229f2c099ff1499e2b76d2681',
}
CORNERS = np.float64([
    [(296, 156), (553, 233), (554, 487), (289, 502)],
    [(306, 243), (759, 90), (807, 629), (312, 591)],
])
# From left to right in each photo, top centre and base centre of each shaft.
COLUMNS = [
    [(103, 289, 85, 662), (653, 367, 652, 557)],
    [(253, 393, 251, 605), (828, 298, 857, 693)],
]
CASKET = [(718, 517), (60, 581)]
AXES = [(-1, -1, 1), (1, -1, -1)]
PLAN = 6.86


def rectangle(width, height):
    return np.float64([[0, 0, 0], [width, 0, 0], [width, height, 0], [0, height, 0]])


def intrinsics(focal):
    return np.float64([[focal, 0, 480], [0, focal, 360], [0, 0, 1]])


def camera(i, view, depth, focal):
    rotation = Rotation.from_rotvec(view[:3]).as_matrix() @ np.diag(AXES[i])
    origin = np.array([view[6], view[7], depth if i == 0 else 0])
    eye = view[3:6]
    matrix = intrinsics(focal) @ rotation

    def project(points):
        pixels = np.atleast_2d(np.asarray(points) - eye) @ matrix.T
        assert pixels[:, 2].min() > 0
        return pixels[:, :2] / pixels[:, 2:]

    def lift(pixel, axis, value):
        ray = np.linalg.solve(matrix, [*pixel, 1])
        return eye + ray * ((value - eye[axis]) / ray[axis])

    return project, lift, origin


def fit(height=5.25, plinth=.24, lock_focal=False, include_floor=True):
    sizes = [(4.4, 3.61), (7.17, height)]
    # First initialise the pose separately on each wall. Only the starting
    # values depend on the provisional 6.86 m between the planes.
    params = [PLAN, FOCAL, 6.26, 1.07, 3.61]
    for i, size in enumerate(sizes):
        ok, rv, t = cv2.solvePnP(rectangle(*size), CORNERS[i], intrinsics(FOCAL), None)
        assert ok
        rotation = Rotation.from_rotvec(rv[:, 0]).as_matrix()
        relative = (-rotation.T @ t[:, 0]) * np.array(AXES[i])
        origin = np.array([8.98, 4.72, PLAN] if i == 0 else [3.51, 5.57, 0])
        params.extend([*rv[:, 0], *(origin + relative), *origin[:2]])
        params.extend([11.04, .42, 2.72, .42] if i == 0 else [2.63, .42, 11.15, .42])

    def errors(p):
        d, f, x, y, z = p[:5]
        # Weights below are sensitivity assumptions, not survey precisions.
        residual = [(d - PLAN) / (1.15 if include_floor else .29),
                    (f - FOCAL) / (.01 if lock_focal else 36), (y - 1.07) / .22]
        for i, (w, h) in enumerate(sizes):
            view = p[5 + 12*i:17 + 12*i]
            project, _, origin = camera(i, view, d, f)
            predicted = project(rectangle(w, h) * AXES[i] + origin)
            residual.extend((predicted - CORNERS[i]).flatten() / 3)
            # The base of the common end wall is partly obscured on both views.
            corner = project([0, 0, origin[2]])[0]
            residual.extend((corner - ([709, 541] if i == 0 else [183, 580])) / [6, 13])
            residual.extend([(view[4] - 1.65) / .19,
                             (origin[1] - h - (1.06 if i == 0 else .22)) / .25])
            for j, (u, v, s, t) in enumerate(COLUMNS[i]):
                xx, stand_off = view[8 + 2*j:10 + 2*j]
                zz = d - stand_off if i == 0 else stand_off
                hh = (2.8 if i == j == 0 else 2.92) + plinth
                residual.append((stand_off - .41) / .172)
                pos = project([[xx, hh, zz], [xx, 0, zz]])
                residual.extend(((pos - [[u, v], [s, t]]) / [[5, 9], [6, 6]]).flatten())
            residual.extend((project([x, y, z])[0] - CASKET[i]) / 4)
            if include_floor:
                foot = project([x, 0, z])[0]
                if i == 0:
                    residual.extend((foot - [720, 635]) / [8, 5])
                else:
                    # The foot in B continues below the crop. Use an inequality.
                    residual.append(min(0., (foot[1] - 723) / 8))
        residual.append((p[9] - p[21]) / .105)
        return np.array(residual)

    result = least_squares(errors, params, x_scale='jac', ftol=1e-7)
    assert result.success
    return result.x


def verify(write, photos):
    if photos:
        for page, digest in ORIGINALS.items():
            assert sha256((photos / (page + '-original.jpg')).read_bytes()).hexdigest() == digest
    audit = {r['馆藏号']: r['尺寸'] for r in table('601-audit.csv')}
    assert '440 cm' in audit['OA 5703'] and '361 cm' in audit['OA 5703']
    assert all(v in audit['GMTT 95 1'] for v in ('717 cm', '507 cm', '525 cm'))
    assert '280 cm' in audit['MR 1084']
    assert all('292 cm' in audit['MR ' + str(i)] for i in range(1087, 1090))
    rows = [['约束', '接见挂毯高米', '柱座假设米', '焦距像素', '两挂毯间距米', 'MS159横向米',
             'MS159离地米', 'MS159距接见挂毯米', '展柜底部纵像素', '底部误差像素',
             'A眼高米', 'B眼高米', 'A墙角点均方根差像素', 'B墙角点均方根差像素']]
    for tag, h, base, lock, floor in [
            ('仅用箱心，偏向导览图', 5.25, .24, False, False),
            ('含柜底', 5.25, .24, False, True),
            ('含柜底，较矮挂毯', 5.07, .24, False, True),
            ('含柜底，较高柱座', 5.25, .44, False, True),
            ('含柜底，按相机焦距', 5.25, .24, True, True)]:
        p = fit(h, base, lock, floor)
        d, f, x, y, z = p[:5]
        rms = []
        for i, size in enumerate([(4.4, 3.61), (7.17, h)]):
            project, _, origin = camera(i, p[5+12*i:17+12*i], d, f)
            pixels = project(rectangle(*size) * AXES[i] + origin)
            rms.append(np.sqrt(np.mean((pixels - CORNERS[i])**2)))
            if i == 0:
                bottom = project([x, 0, z])[0, 1]
        rows.append([tag] + [f'{n:.3f}' for n in
                            [h, base, f, d, x, y, z, bottom, bottom - 635, p[9], p[21], *rms]])
    export('601-depth.csv', rows, write)
    print('601. Rechecked paired views and', len(rows) - 1, 'sensitivity cases.')


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--photos', type=Path)
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    verify(args.write, args.photos)

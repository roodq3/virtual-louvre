"""Two dated views of the Cabinet chinois, before the 2021 rehang.

Run with --write to refresh the two tables. Requires numpy and scipy.
A projection residual measures agreement with the photographs, not accuracy
of the building survey. All inputs are from the room files in this directory.
"""

import csv
import hashlib
import io
from math import cos, sin, degrees
from pathlib import Path
import sys

import numpy as np
from scipy.optimize import least_squares

here = Path(__file__).resolve().parent
photos = [
    (78729467, 552, 736, '8f8eab1da971f4efeb6eb72b99adbf614829fdf957fa9983105fbf446d34c041'),
    (78729508, 778, 584, '47578f700e17aacb0a889dca6971c20816a7b39288bedf6c18fa4878b5c8c6f4'),
]
if '--photos' in sys.argv:
    folder = Path(sys.argv[sys.argv.index('--photos') + 1])
    for key, _, _, digest in photos:
        raw = (folder / (str(key) + '.jpg')).read_bytes()
        assert hashlib.sha256(raw).hexdigest() == digest
official = here.parent / 'public' / 'rooms' / '291801.jpg'
assert hashlib.sha256(official.read_bytes()).hexdigest() == (
    '446613189450f5bd9c438f30be1442d6726c7cf9d079c1fcf5d34383a721b2d4'
)


def project(p, view, xyz):
    # Camera in metres from the NW corner. +x east, +y up, +z south.
    # Both 2019 exposures use the same Canon G15 lens setting, 6.1 mm.
    x, y, z, yaw, pitch, roll = p[view*6:view*6+6]
    dx, dy, dz = np.array(xyz) - [x, y, z]
    u = cos(yaw)*dx + sin(yaw)*dz
    v = sin(yaw)*dx - cos(yaw)*dz
    a = cos(pitch)*dy - sin(pitch)*v
    b = sin(pitch)*dy + cos(pitch)*v
    _, width, height, _ = photos[view]
    f = p[12] * max(width, height) / 960
    uv = np.array([cos(roll)*u + sin(roll)*a, sin(roll)*u - cos(roll)*a])
    return f * uv / max(.01, b) + [width/2, height/2]


def landmarks(p):
    w, west, north, h, k, hearth, chest, console = p[13:21]

    def desk(i, j):
        # One rigid rectangle shared by both exposures, OA 6083.
        x, z, a = p[21:]
        return [
            x + .9225*i*cos(a) - .5035*j*sin(a),
            .82,
            z + .5035*j*cos(a) + .9225*i*sin(a),
        ]

    # Upper left of each resized proof is (0, 0). For the two gilded
    # corners of the red chest use the front of the apron under the slab.
    return [
        (0, '书桌前左', desk(-1, 1), (190, 540), 4),
        (0, '书桌前右', desk(1, 1), (346, 612), 4),
        (0, '书桌后右', desk(1, -1), (486, 584), 4),
        (1, '书桌前左', desk(-1, 1), (107, 546), 4),
        (1, '书桌前右', desk(1, 1), (472, 498), 4),
        (1, '书桌后右', desk(1, -1), (390, 469), 4),
        (0, '魔头像挂毯左上', [0, h+3.60, west+1.48], (58, 66), 3.5),
        (0, '魔头像挂毯右上', [0, h+3.60, west-1.48], (284, 166), 3.5),
        (0, '魔头像挂毯左下', [0, h, west+1.48], (42, 499), 3.5),
        (0, '魔头像挂毯右下', [0, h, west-1.48], (280, 477), 3.5),
        (0, '西北墙裙转角', [0, .96, 0], (338, 473), 3.5),
        (0, '天文学家左上', [north-1.575, k+3.395, 0], (410, 187), 3.5),
        (0, '天文学家左下', [north-1.575, k, 0], (416, 470), 3.5),
        (1, '天文学家右上', [north+1.575, k+3.395, 0], (241, 93), 3.5),
        (1, '天文学家右下', [north+1.575, k, 0], (235, 399), 3.5),
        (1, '东北墙裙转角', [w, .96, 0], (319, 398), 3.5),
        (1, '壁炉台左上', [w-.435, 1.21, hearth-.875], (487, 389), 6),
        (1, '壁炉台右上', [w-.435, 1.21, hearth+.875], (707, 394), 6),
        (1, '壁炉右脚', [w-.39, .015, hearth+.832], (699, 562), 6),
        (1, '壁镜左下', [w-.055, 1.21, hearth-.81], (517, 389), 6),
        (1, '壁镜右下', [w-.055, 1.21, hearth+.81], (692, 394), 6),
        (0, '红漆柜左上', [.63, .875, chest+.72], (164, 512), 6),
        (0, '红漆柜右上', [.63, .875, chest-.72], (258, 497), 6),
        (1, '靠墙桌左上', [console-.611, .815, .611], (33, 433), 6),
        (1, '靠墙桌右上', [console+.611, .815, .611], (182, 423), 6),
        (0, '靠墙桌左上', [console-.611, .815, .611], (481, 497), 6),
    ]


def fit(initial, width=None, omit_desk=False):
    def residual(p):
        w, west, north, h, k, hearth, chest, console = p[13:21]
        # Loose priors from the map. Rerun with a prescribed width to
        # make the discrepancy with the plan visible in pixel units.
        r = [
            (p[1]-1.63)/.15, (p[7]-p[1])/.08, p[5]/.03, p[11]/.03,
            (p[12]-790)/65, (w-4.27)/.16, (west-2.09)/.2, (north-w/2)/.08,
            (h-.927)/.09, (k-.94)/.1, (hearth-2.75)/.16,
            (chest-west)/.18, (console-north)/.13,
        ]
        for view, name, pos, pt, weight in landmarks(p):
            if omit_desk and name.startswith('书桌'):
                continue
            r.extend((project(p, view, pos) - pt) / weight)
        if width is not None:
            r.append((w-width)/.0001)
        return r

    solution = least_squares(residual, initial, loss='soft_l1')
    assert solution.success
    return solution.x


def check(name, rows):
    stream = io.StringIO()
    csv.writer(stream).writerows(rows)
    content = stream.getvalue().encode('utf-8-sig')
    file = here / ('613-' + name + '.csv')
    if '--write' in sys.argv:
        file.write_bytes(content)
    assert file.read_bytes() == content, file


def measure(p, omit=False):
    errors = []
    for view, name, pos, pt, _ in landmarks(p):
        if omit and name.startswith('书桌'):
            continue
        errors.extend(project(p, view, pos) - pt)
    return np.sqrt(np.mean(np.square(errors)))


if __name__ == '__main__':
    guess = [
        3.5, 1.66, 5.7, -.46, .13, 0, 1.46, 1.66, 5.7, .32, .14, 0,
        790, 4.22, 2.12, 2.11, .91, .98, 2.936, 2.126, 2.06, 2.55, 3.88, .46,
    ]
    p = fit(guess)
    records = [['图号', '部位', '观测横', '观测纵', '东向米', '高度米', '南向米',
                '横向偏差像素', '纵向偏差像素', '权重尺度像素']]
    for view, name, pos, pt, weight in landmarks(p):
        delta = project(p, view, pos) - pt
        records.append([photos[view][0], name, *pt, *np.round(pos, 3), *delta.round(2), weight])
    check('spatial', records)

    comparison = [['条件', '宽度米', '像素均方根', '等效长边960焦距像素', '西挂毯距北墙米',
                   '天文学家距西墙米', '壁炉距北墙米', '红柜距北墙米', '靠墙桌距西墙米',
                   '书桌距西墙米', '书桌距北墙米', '书桌朝东偏南度']]
    for tag, opt in [('两图联合', {}), ('不取书桌', dict(omit_desk=True)), ('固定图宽', dict(width=4.16))]:
        v = p if not opt else fit(p, **opt)
        omit = opt.get('omit_desk', False)
        values = [v[13], measure(v, omit), v[12], v[14], v[15], *v[18:21]]
        row = [tag, *np.round(values, 3)]
        row.extend(['', '', ''] if omit else np.round([*v[21:23], degrees(v[23])], 3))
        comparison.append(row)
        print(tag, row[1], 'm', row[2], 'px')
    check('width', comparison)

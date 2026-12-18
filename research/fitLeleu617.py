"""Least-squares registration of Leleu, never used to alter the official plan.
Fit 2018-02-28 (left and right) and 2019-05-10 (axial) photographs together.
Lengths in metres. Origin below the centre of OA 9389. +x right, +z toward
the doorway. Points measured on 960- and 640-wide reference copies.
"""
import argparse
import csv
from io import StringIO
from pathlib import Path

import numpy as np
from scipy.optimize import least_squares
from fitLouisXV614 import rotation

photos = ['80289286', '67238116', '67238094']
focus = 6.1 * 960 / (0.293 * 25.4)


def marks(p):
    height, left, right, x1, x2, depth, plinth, al, ar, sofa = p[18:]
    yield '挂毯左下', (-1.37, height, 0), [(185, 529), (333, 353), (4, 338)], 3
    yield '挂毯右下', (1.37, height, 0), [(701, 534), None, (348, 328)], 3
    # The side walls appear darker at the join. Softer weights than the
    # edges of the tapestry. Bottom and skirting are only partly visible.
    yield '左墙角', (left, 1.3, 0), [(75, None), (276, None), None], 13
    yield '右墙角', (right, 1.3, 0), [(805, None), None, (413, None)], 13
    yield '后墙脚', (1.14, 0, 0), [(None, 689), None, None], 10
    for x, name, lines in [
        (x1, '左', [[(104, 386), (289, 272), None], [(101, 483), (287, 326), None]]),
        (x2, '右', [[(789, 396), None, (401, 244)], [(788, 486), None, (399, 299)]]),
    ]:
        yield name + '蓝瓶盖', (x, plinth+.475, depth), lines[0], 3
        yield name + '蓝瓶座', (x, plinth, depth), lines[1], 3
    yield '长椅背顶', (0, 1.003, sofa), [(None, 506), (None, 351), (None, 322)], 5
    yield '翻板柜内前角', (left+.45, 1.513, al), [(70, 410), (250, 283), None], 4
    yield '翻板柜外前角', (left+.45, 1.513, al+1.16), [None, (128, 285), None], 4
    yield '翻板柜外后角', (left, 1.513, al+1.16), [None, (68, 283), None], 4
    yield '抽屉柜内前角', (right-.45, 1.515, ar), [(845, 419), None, (433, 256)], 4
    yield '抽屉柜外前角', (right-.45, 1.515, ar+1.155), [None, None, (551, 262)], 4
    yield '抽屉柜外后角', (right, 1.515, ar+1.155), [None, None, (624, 264)], 4


def project(camera, xyz, f):
    u, v, d = rotation(*camera[3:]) @ (np.array(xyz)-camera[:3])
    return np.array([480+f*u/d, 360+f*v/d])


def measures(p, f):
    for name, xyz, obs, weight in marks(p):
        for i, pair in enumerate(obs):
            if pair:
                xy = project(p[i*6:i*6+6], xyz, f)
                pixel = np.array([np.nan if t is None else t*(1.5 if i else 1.) for t in pair])
                yield photos[i], name, xyz, pixel, xy-pixel, weight


def loss(p, f):
    for *_, error, weight in measures(p, f):
        yield from error[np.isfinite(error)]/weight
    # The two blue bases stand against the end wall and the sofa is close
    # to it. Penalize deep or negative offsets, not room symmetry.
    yield (p[23]-.21)/.087
    yield (p[27]-.18)/.12
    for i in range(3):
        yield p[6*i+5]/.041


def solve(f=focus):
    p = [0, 1.68, 4.16, 0, 0, 0,
         0, 1.68, 4.16, .37, 0, 0,
         0, 1.68, 4.16, -.37, 0, 0,
         .83, -2., 2., -1.7, 1.7, .21, 1.1, 1.03, 1.03, .18]
    result = least_squares(lambda p: list(loss(p, f)), p, max_nfev=300)
    assert result.success
    return result.x


def export(name, lines, write):
    target = Path(__file__).with_name('617-' + name + '.csv')
    buf = StringIO(newline='')
    csv.writer(buf).writerows(lines)
    data = buf.getvalue().encode('utf-8-sig')
    if write:
        target.write_bytes(data)
    assert target.read_bytes() == data


def main(write):
    variants = [['焦距像素', '后墙宽米', '挂毯下沿高米', '左柜离后墙米', '右柜离后墙米',
                 '左蓝瓶横坐标米', '右蓝瓶横坐标米', '蓝瓶底高米', '正面机位离后墙米', '最大残差像素']]
    points = [['图号', '读点', '横向米', '高米', '离墙米', '读数横', '读数纵', '横向差像素', '纵向差像素']]
    digits = lambda vals: ['' if np.isnan(x) else round(float(x), 4) for x in vals]
    for mult in [.94, 1, 1.06]:
        f = mult*focus
        p = solve(f)
        peak = 0
        for source, label, xyz, pix, delta, _ in measures(p, f):
            if mult == 1:
                points.append([source, label, *digits(xyz), *digits(pix), *digits(delta)])
            peak = max(peak, np.nanmax(np.abs(delta)))
        variants.append(digits([f, p[20]-p[19], p[18], p[25], p[26], p[21], p[22], p[24], p[2], peak]))
        print(variants[-1])
    export('leleu', points, write)
    export('leleu-focus', variants, write)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    main(parser.parse_args().write)


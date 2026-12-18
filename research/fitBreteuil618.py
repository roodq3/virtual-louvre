"""Estimate a Breteuil doorway from two candelabra and the door reveals.
The two supports are measured as a pair, without assigning either ARK.
Origin at wall foot under doorway. Positive x is image-right, z into room.
"""
import argparse
import csv
from io import StringIO
from pathlib import Path

import numpy as np
from scipy.optimize import least_squares
from fitLouisXV614 import rotation

here = Path(__file__).resolve().parent
# Canon G15, EXIF focal length in mm divided by sensor extent along
# the long side, in this portrait view 1280 px on the y axis.
focus = 6.1 * 1280 / (.293 * 25.4)


def marks(p, h, wick):
    width, head, half, offset, plinth, cornice, end, wall_base = p[6:]
    for sign in (-1, 1):
        left = sign < 0
        name = '左' if left else '右'
        x = sign * half
        yield name+'柱脚', (x, 0, offset), (96, 1146) if left else (469, 1132), 8
        yield name+'像座', (x, plinth, offset), (109, 933) if left else (468, 927), 4
        # Sample to the highest socket. Show an alternative that includes
        # the electric candle, not only uncertainty about the lens.
        top = ((113, 673) if left else (476, 686)) if wick else ((113, 704) if left else (476, 723))
        yield name+'灯顶', (x, plinth+h, offset), top, 8
        for edge in (-1, 1):
            yield name+'像座边', (x+edge*.1525, plinth, offset), (
                (109 if left else 468)+edge*(25 if left else 23), None), 5
            yield name+'灯枝边', (x+edge*.2875, plinth+h*.75, offset), (
                (108 if left else 475)+edge*(41 if left else 37), None), 7
        u = sign*width/2
        yield name+'门脚', (u, 0, 0), (175, 1137) if left else (403, 1117), 6
        yield name+'门楣', (u, head, 0), (197, 659) if left else (400, 665), 5
        yield name+'踢脚线', (u, wall_base, 0), (179, 1063) if left else (403, 1050), 5
        yield name+'檐线', (u, cornice, 0), (201, 599) if left else (400, 602), 6
    yield '右墙折角上', (end, cornice, 0), (557, 587), 6
    yield '右墙折角下', (end, 0, 0), (567, 1124), 6


def project(p, f, h, wick=False):
    a = rotation(*p[3:6])
    for label, xyz, (x, y), weight in marks(p, h, wick):
        i, j, k = a @ (xyz-p[:3])
        yield label, xyz, x, y, f*i/k+480, f*j/k+640, weight


def fit(f, h, wick=False):
    def residuals(p):
        for _, _, x, y, u, v, weight in project(p, f, h, wick):
            yield (u-x)/weight
            if y is not None:
                yield (v-y)/weight
        # The column cannot stand behind the plaster or across the doorway.
        yield (p[9]-.31)/.15
    p = [-.6, 1.6, 7.1, .26, .24, .01, 1.5, 3.18, 1.2, .32, 1.29, 3.55, 1.84, .46]
    res = least_squares(lambda p: list(residuals(p)), p)
    assert res.success
    err = []
    for _, _, x, y, u, v, _ in project(res.x, f, h, wick):
        err.append(u-x)
        if y is not None:
            err.append(v-y)
    return res.x, float(np.sqrt(np.mean(np.square(err))))


def check(write):
    rows = [['焦距像素', '烛台参考高度米', '上缘读点', '门宽米', '门高米', '柱中心距米',
             '柱心离墙米', '支柱高米', '檐口下米', '门中至右墙折角米', '墙脚石高米', '单轴均方根像素']]
    for f, h, wick in [(focus, 1.4275, False), (focus*.9, 1.4275, False),
                       (focus*1.1, 1.4275, False), (focus, 1.415, False),
                       (focus, 1.44, False), (focus, 1.4275, True)]:
        p, err = fit(f, h, wick)
        rows.append([round(f, 2), h, '烛焰' if wick else '烛座'] +
                    [round(k, 4) for k in [p[6], p[7], 2*p[8], *p[9:], err]])
    output = StringIO()
    csv.writer(output).writerows(rows)
    path = here / '618-passage.csv'
    data = output.getvalue().encode('utf-8-sig')
    if write:
        path.write_bytes(data)
    assert path.read_bytes() == data
    assert fit(focus, 1.4275)[1] < 9
    print(output.getvalue())


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--write', action='store_true')
    check(ap.parse_args().write)

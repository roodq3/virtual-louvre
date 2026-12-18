"""Project the visible floor diamonds in Tangopaso's 2019 picture.
Measure the laying pattern independently of any assumption of regular walls.
"""
import argparse
import csv
from io import StringIO
from pathlib import Path

import numpy as np
from scipy.optimize import least_squares
from fitBreteuil618 import fit, focus, rotation

# x and y read from a 960 x 175 strip of the 960 x 1280 reference.
# Indices increase from left to right. Index 0 is on the ray just left
# of the image centre. Omit the washed-out tiles next to the doorway.
rings = [
    (-3, [(105, 67), (182, 54), (262, 46), (338, 41), (411, 41), (486, 43),
          (559, 50), (630, 62), (701, 77), (768, 99), (831, 127), (890, 159)]),
    (-4, [(71, 99), (137, 85), (204, 73), (271, 66), (337, 62), (402, 60),
          (465, 64), (527, 70), (587, 81), (643, 95), (697, 114), (745, 138), (792, 166)]),
    (-5, [(60, 132), (113, 114), (167, 100), (223, 90), (280, 84), (336, 80),
          (392, 80), (446, 83), (499, 89), (549, 98), (596, 110), (638, 127), (674, 148)]),
    (-6, [(70, 159), (107, 142), (149, 127), (193, 115), (240, 106), (287, 99),
          (335, 97), (382, 97), (428, 100), (472, 105), (513, 112), (552, 124),
          (585, 138), (613, 156)]),
    (-6, [(116, 165), (146, 150), (180, 138), (217, 128), (256, 120), (295, 114),
          (335, 111), (375, 112), (413, 114), (448, 118), (482, 125), (513, 135), (540, 147), (560, 162)]),
]


def sample(f, h, wick=False):
    p, _ = fit(f, h, wick)
    inv = rotation(*p[3:6]).T
    points = []
    for mid, ring in rings:
        row = []
        for x, y in ring:
            direction = inv @ [x-480, y+1105-640, f]
            q = p[:3]-direction*p[1]/direction[1]
            row.append(q[[0, 2]])
        points.append((mid, np.array(row)))
    return points


def residuals(p, points):
    # Infer one common floor centre and one angular pitch. Fit each
    # circle separately, without assuming a geometric progression.
    shift, depth, phase, step, *radii = p
    for (start, ring), r in zip(points, radii):
        for n, point in enumerate(ring, start):
            a = phase+n*step
            yield point[0] - shift - r*np.sin(a)
            yield point[1] - depth + r*np.cos(a)


def measure(f, h, wick=False):
    points = sample(f, h, wick)
    p = [0, 3.1, 0, .16, 2.9, 2.5, 2.1, 1.7, 1.4]
    fitted = least_squares(lambda p: list(residuals(p, points)), p, loss='soft_l1', f_scale=.035)
    assert fitted.success
    x, depth, phase, step, *r = fitted.x
    error = float(np.sqrt(np.mean(fitted.fun**2)))
    return [x, depth, np.degrees(phase), np.degrees(step), 2*np.pi/step, *r, error]


def check(write):
    rows = [['焦距像素', '烛台参考高度米', '上缘读点', '圆心横距米', '圆心距门墙米',
             '第零条半径角度', '菱形间隔角度', '换算一圈数量', '外圈半径米', '二圈米', '三圈米',
             '四圈米', '五圈米', '单轴均方根米']]
    for f, h, wick in [(focus, 1.4275, False), (focus*.9, 1.4275, False),
                       (focus*1.1, 1.4275, False), (focus, 1.415, False),
                       (focus, 1.44, False), (focus, 1.4275, True)]:
        values = measure(f, h, wick)
        rows.append([round(f, 2), h, '烛焰' if wick else '烛座']+[round(k, 4) for k in values])
    output = StringIO()
    csv.writer(output).writerows(rows)
    path = Path(__file__).with_name('618-floor.csv')
    data = output.getvalue().encode('utf-8-sig')
    if write:
        path.write_bytes(data)
    assert path.read_bytes() == data
    print(output.getvalue())


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--write', action='store_true')
    check(ap.parse_args().write)

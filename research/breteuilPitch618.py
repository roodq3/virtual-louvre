"""Test alternative counts of diamond tiles using two unseen floor rings.
Use one projection, five radii and one common centre with no prior on depth.
The integer count is a hypothesis only. Positions are never used as ARKs.
"""
import argparse
import csv
from io import StringIO
from pathlib import Path

import numpy as np
from scipy.optimize import least_squares
from fitBreteuil618 import fit, focus, project, rotation
from breteuilFloor618 import rings


def evaluate(p, count, h, wick):
    f = p[0]
    frame = p[1:15]
    shift, depth, phase, *radii = p[15:]
    errors = []
    for _, _, x, y, u, v, weight in project(frame, f, h, wick):
        errors.append((u-x)/weight)
        if y is not None:
            errors.append((v-y)/weight)
    errors.extend([(frame[9]-.31)/.15, (f-focus)/(.1*focus)])
    a = rotation(*frame[3:6])
    groups = []
    for (start, dots), r in zip(rings, radii):
        angle = phase + (start + np.arange(len(dots))) * (2*np.pi/count)
        xy = np.array(dots, dtype=float)
        xy[:, 1] += 1105
        xyz = np.column_stack([shift+r*np.sin(angle), np.zeros(len(dots)), depth-r*np.cos(angle)])
        rays = (xyz-frame[:3]) @ a.T
        predicted = [480, 640]+rays[:, :2] * f/rays[:, 2:]
        groups.append(predicted-xy)
    return np.array(errors), groups


def fit_rings(count, h=1.4275, wick=False):
    # On the second and fourth ring use just one diamond to estimate
    # the radius. No other points in those two rings inform calibration.
    def split(p):
        errors, groups = evaluate(p, count, h, wick)
        train = [errors, (groups[0]/2).ravel(), (groups[2]/2).ravel(), (groups[4]/2).ravel()]
        test = []
        for i in (1, 3):
            centre = -rings[i][0]
            train.append(groups[i][centre]/2)
            test.append(np.delete(groups[i], centre, axis=0))
        return np.concatenate(train), np.concatenate(test)
    v, _ = fit(focus, h, wick)
    p = [focus, *v, .38, 2.9, 0, 2.45, 2.02, 1.66, 1.35, 1.1]
    solution = least_squares(lambda p: split(p)[0], p, x_scale='jac', loss='soft_l1',
                             max_nfev=175, ftol=1e-7)
    assert solution.success
    p = solution.x
    _, holdout = split(p)
    return p, float(np.sqrt(np.mean(holdout**2)))


def check(write):
    table = [['一圈假定块数', '烛台参考高度米', '上缘读点', '留出单轴均方根像素', '焦距像素',
              '门宽米', '门高米', '柱中心距米', '支柱高米', '圆心横距米', '圆心距门墙米',
              '半径起角度', '外圈米', '二圈米', '三圈米', '四圈米', '五圈米']]
    for count, h, wick in [(n, 1.4275, False) for n in range(29, 38)] + [
            (32, 1.415, False), (32, 1.44, False), (32, 1.4275, True)]:
        p, rms = fit_rings(count, h, wick)
        values = [rms, p[0], p[7], p[8], p[9]*2, p[11], p[15], p[16], np.degrees(p[17]), *p[18:]]
        table.append([count, h, '烛焰' if wick else '烛座']+[round(k, 3) for k in values])
    out = StringIO()
    csv.writer(out).writerows(table)
    path = Path(__file__).with_name('618-pitch.csv')
    data = out.getvalue().encode('utf-8-sig')
    if write:
        path.write_bytes(data)
    assert path.read_bytes() == data
    print(out.getvalue())


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--write', action='store_true')
    check(ap.parse_args().write)

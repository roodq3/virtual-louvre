"""Check two independent photographic readings of Riahi case 1A.

Withhold every point of a group together. The planar fit only checks that
the two photographs label the same shelf positions. It cannot distinguish
two similar services or predict their exact distance from the glass.
"""
from pathlib import Path
from statistics import median
import csv
import hashlib
import io
import math
import re
import sys

here = Path(__file__).resolve().parent


def read(name):
    with (here / ('620-' + name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def fit(rows):
    # Small least-squares fit in scaled local coordinates, by elimination.
    n = len(rows[0]) - 1
    m = [[sum(x[i] * x[j] for x in rows) for j in range(n + 1)] for i in range(n)]
    for i in range(n):
        j = max(range(i, n), key=lambda k: abs(m[k][i]))
        m[i], m[j] = m[j], m[i]
        m[i] = [v / m[i][i] for v in m[i]]
        for j in range(n):
            if i != j:
                m[j] = [u - m[j][i] * v for u, v in zip(m[j], m[i])]
    return [row[-1] for row in m]


def marks(text, photo):
    points = [tuple(map(int, item.split(','))) for item in text.split()]
    for x, y in points:
        assert 0 <= x < int(photo['宽']) and 0 <= y < int(photo['高'])
    return points


def normalize(x, y):
    return (x - 245) / 150, (y - 300) / 200


def align(points):
    eq = []
    for x, y, u, v in points:
        x, y = normalize(x, y)
        u, v = (u - 1850) / 350, (v - 1300) / 500
        eq.append([x, y, 1, 0, 0, 0, -u*x, -u*y, u])
        eq.append([0, 0, 0, x, y, 1, -v*x, -v*y, v])
    a, b, c, d, e, f, g, h = fit(eq)

    def error(point):
        x, y, u, v = point
        x, y = normalize(x, y)
        z = 1 + g*x + h*y
        return math.hypot(1850 + 350*(a*x+b*y+c)/z - u, 1300 + 500*(d*x+e*y+f)/z - v)

    return error


def run():
    refs = read('1A-photos')
    assert [r['照片'] for r in refs] == ['291807', '159447503']
    for r in refs:
        assert hashlib.sha256((here / r['存放位置']).read_bytes()).hexdigest() == r['SHA-256']
    archive = {r['ARK']: r for r in read('audit') if r['2025年6月位置'].endswith('Vitrine 1A')}
    entries = read('1A')
    assert len(archive) == 32 and len(entries) == 30
    assert set(archive) == {key for r in entries for key in r['ARK候选'].split(' | ')}
    assert sum(r['判定'] == '单一候选' for r in entries) == 26
    groups, scales = [], {}
    for i, row in enumerate(entries):
        keys = row['ARK候选'].split(' | ')
        assert [archive[k]['馆藏号'] for k in keys] == row['馆藏号候选'].split(' | ')
        assert all(archive[k]['复核位置'].endswith('Vitrine 1A') for k in keys)
        assert (len(keys) == 1) == (row['判定'] == '单一候选')
        left, right = marks(row['厅照291807像素'], refs[0]), marks(row['现场图159447503像素'], refs[1])
        assert len(left) == len(right) and 1 <= len(left) <= 2
        groups.append([(*a, *b) for a, b in zip(left, right)])
        if row['碟径厘米']:
            diameter = float(row['碟径厘米'])
            assert len(keys) == 1
            values = re.findall(r'Diamètre ([\d,]+) cm', archive[keys[0]]['尺寸'])
            assert diameter == max(float(v.replace(',', '.')) for v in values)
            size = int(row['现场图碟下缘']) - int(row['现场图碟上缘'])
            assert int(row['现场图碟上缘']) < right[0][1] < int(row['现场图碟下缘'])
            scales[i] = (size, diameter)
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(['编号', '现场照留组核对距离像素', '碟缘高像素', '馆方直径厘米', '留一法每米像素', '直径差厘米'])
    errors, residuals = [], []
    for i, group in enumerate(groups):
        err = align([point for j, g in enumerate(groups) if j != i for point in g])
        ds = [err(p) for p in group]
        errors.extend(ds)
        fields = ['', '', '', '']
        if i in scales:
            size, diameter = scales[i]
            px = median(s/d for j, (s, d) in scales.items() if j != i)
            diff = size / px - diameter
            residuals.append(abs(diff))
            fields = [size, diameter, round(px * 100, 2), round(diff, 2)]
        writer.writerow([i + 1, ' | '.join(str(round(v, 2)) for v in ds), *fields])
    print(len(errors), 'points, error in px', round(median(errors), 2), round(max(errors), 2))
    print(len(scales), 'saucers, median px/m', round(median(100*s/d for s, d in scales.values()), 2),
          'error in cm', round(median(residuals), 2), round(max(residuals), 2))
    path = here / '620-1A-checks.csv'
    data = out.getvalue().encode('utf-8-sig')
    if '--write' in sys.argv:
        path.write_bytes(data)
    assert path.read_bytes() == data


if __name__ == '__main__':
    run()

"""Register two 2006 frontal photographs of Louvre room 334, case 11.

The output concerns observed points on a frontal projection. No floor
elevation, global location, depth or installation date is inferred.
Run without arguments to check, or with --write to regenerate the table.
"""
from collections import Counter
import csv
from io import StringIO
from math import ceil, hypot
from pathlib import Path
from statistics import median
import sys

ROOT = Path(__file__).resolve().parent
LEFT, RIGHT = '19106481', '19106479'
# The head of the same human-headed cat provides the origin in both photos.
# Each coordinate is on the top of the head, not at a hidden base.
ORIGIN = {LEFT: (865, 286), RIGHT: (104, 293)}
# Upright or front-facing pieces with clear top and bottom contours.
# Use several heights across each plate to reduce the effect of mount depth.
REFERENCE = {
    LEFT: ['E 606', 'E 11647', 'E 611', 'E 11245', 'E 11225', 'E 10920', 'E 22956', 'E 17436'],
    RIGHT: ['E 17355', 'E 8063', 'E 11567', 'E 10849', 'E 10816', 'AF 8276', 'N 960', 'E 22544'],
}
# Check other shared contours independently of both the origin and scale fit.
# Curled wig and narrow jar, measured at centre of the upper contour.
CHECKS = [('E 10891', (834, 536), (73, 524)), ('E 21486', (859, 797), (122, 764))]


def layer(picture, y):
    if picture == LEFT:
        if y < 600:
            return '左侧嵌饰板'
        if y < 800:
            return '左侧玻璃器层'
        return '左下镶片板' if y < 1000 else '左下'
    if y < 380:
        return '右侧上层'
    if y < 630:
        return '右侧中层'
    if y < 885:
        return '右侧下层'
    return '右侧下部台面'


def offset(plate, point, factor):
    x, y = point
    x0, y0 = ORIGIN[plate]
    return (x - x0) / factor, (y0 - y) / factor


def calculate():
    with (ROOT / '334-11-observations.csv').open(encoding='utf-8-sig', newline='') as f:
        rows = list(csv.DictReader(f))
    frontal = [r for r in rows if r['参照图编号'] in ORIGIN and r['把握'] != '待核']
    assert len(frontal) == 95 and len({r['ARK'] for r in frontal}) == len(frontal)
    scale = {}
    for photo, inventory in REFERENCE.items():
        ref = [r for r in frontal if r['馆藏号'] in inventory]
        assert Counter(r['馆藏号'] for r in ref) == Counter(inventory)
        assert all(r['参照图编号'] == photo and int(r['参照宽']) == 900 and
                   int(r['参照高']) == 1200 for r in ref)
        values = [(int(r['下']) - int(r['上'])) * 100 / float(r['馆方高度cm'].replace(',', '.'))
                  for r in ref]
        scale[photo] = median(values)
        print(photo, 'px/m', round(min(values), 1), round(scale[photo], 1), round(max(values), 1))
    for name, left, right in CHECKS:
        a, b = offset(LEFT, left, scale[LEFT]), offset(RIGHT, right, scale[RIGHT])
        delta = hypot(a[0] - b[0], a[1] - b[1])
        print(name, 'registration difference in m', round(delta, 3))
        assert delta < 0.13
    out = StringIO(newline='')
    writer = csv.writer(out)
    writer.writerow('ARK 馆藏号 参照图编号 部位 取点横 取点纵 相对向右米 相对向上米 预留复核范围米 把握'.split())
    counts = Counter()
    for r in frontal:
        key = r['参照图编号']
        x, y = int(r['取点横']), int(r['取点纵'])
        dx, dy = offset(key, (x, y), scale[key])
        # Keep a 10 cm registration allowance and another 10% for perspective.
        # This is a working tolerance, not an instrumental uncertainty.
        allowance = ceil((0.10 + 0.10 * hypot(dx, dy)) * 100) / 100
        band = layer(key, y)
        if key == LEFT and y >= 1000:
            band = '左下制作台' if x < 420 else '左下镶片板'
        counts[band] += 1
        writer.writerow([r['ARK'], r['馆藏号'], key, band, x, y, f'{dx:.2f}', f'{dy:.2f}',
                         f'{allowance:.2f}', r['把握']])
    print(dict(counts))
    return out.getvalue().encode('utf-8-sig')


if __name__ == '__main__':
    target = ROOT / '334-11-relative.csv'
    data = calculate()
    if sys.argv[1:] == ['--write']:
        target.write_bytes(data)
    assert data == target.read_bytes()


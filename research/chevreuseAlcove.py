"""Recover transverse dimensions from the rectified elevation in Louvre 291809.

Pixel origin at top left. This constrains horizontal positions at the depth
of each floor contact and supplies no metric camera-to-subject distance.
"""
import csv
from hashlib import sha256
import io
import itertools
import json
import math
from pathlib import Path
import re
from statistics import median
import sys
from checkChevreuse import rows

here = Path(__file__).parent

# Straight edges above the doors to the left and right of the bed.
# The subpixel segment endpoints are preserved to reproduce the projection.
left = [(220.5, 123.4, 108.0, 57.0), (172.2, 100.3, 219.2, 127.2)]
right = [(852.0, 52.0, 736.7, 120.3), (738.6, 123.9, 850.6, 59.3)]
# Measurements are of the object group only. The four armchairs have
# the same height. There is no assignment to particular accession numbers.
seats = ['OA 10295', 'OA 10296', 'OA 10291', 'OA 10294']
scales = [
    ('床左侧扶手椅', 317, 388, seats),
    ('床右侧扶手椅', 316, 388, seats),
    ('前景左侧扶手椅', 358, 488, seats),
    ('前景右侧扶手椅', 355, 489, seats),
    ('卷盖写字台左腿', 322, 425, ['OA 10421']),
    ('卷盖写字台右腿', 327, 447, ['OA 10421']),
]
# Left and right floor contacts at nominally the same depth.
sections = [
    ('床龛壁柱内缘', 283, 673, 403, 403),
    ('两把床侧椅中线', 357, 597, 388, 388),
    ('床座前沿', 399, 559, 414, 414),
    ('两把前景椅中线', 130, 831, 488, 489),
]


def line(segment):
    u, v, x, y = segment
    m = (y-v)/(x-u)
    return m, v-m*u


def meet(a, b):
    m, v = line(a)
    n, w = line(b)
    x = (w-v)/(m-n)
    return x, m*x+v


def calculate():
    ref, = [r for r in rows('references') if r['编号'] == '291809']
    image = here / ref['存放位置']
    assert sha256(image.read_bytes()).hexdigest() == ref['SHA-256']
    assert (ref['宽像素'], ref['高像素']) == ('950', '500')
    records = {r['馆藏号']: r for r in rows('audit')}
    plan = json.loads((here.parent/'src/core/levels.json').read_bytes())
    zone, = [z for z in plan['1']['zones'] if z['id'] == '291809']
    shape, = zone['poly']
    # Intersect the middle horizontal line with the vertical stretches.
    verts = list(zip(shape[::2], shape[1::2]))
    xs = [u for (u,v),(x,y) in zip(verts, verts[1:]+verts[:1])
          if u == x and min(v, y)<zone['at'][1]<max(v, y)]
    assert len(xs) == 2
    scale = float(re.search(r'export const unit = ([.0-9]+)',
                            (here.parent/'src/core/palace.js').read_text())[1])
    span = (max(xs)-min(xs))*scale
    out = io.StringIO(newline='')
    writer = csv.writer(out)
    writer.writerow(['基准', '取点像素或图单位', '估算项', '中值', '低值', '高值', '单位'])
    def report(label, xy, measure, values, unit='米'):
        assert all(math.isfinite(v) for v in values)
        writer.writerow([label, xy, measure, *[round(v, 3) for v in
                         (median(values), min(values), max(values))], unit])

    report('一层图中段', str(sorted(xs)), '图面宽度', [span])
    points = [meet(l,r) for l,r in itertools.product(left,right)]
    u, horizon = map(median, zip(*points))
    report('两侧门楣', str(left + right), '纵深方向消失点X', [p[0] for p in points], '像素')
    report('两侧门楣', '', '地平线Y', [p[1] for p in points], '像素')
    # For a level perspective view, an upright segment H projects to
    # height h. Its base is h * camera_height / H below the horizon.
    heights = []
    for name, top, base, group in scales:
        common, = {float(re.search(r'Hauteur ([0-9,]+) cm',records[inv]['尺寸'])[1].replace(',', '.'))/100
                   for inv in group}
        heights.append(common*(base-horizon)/(base-top))
        hh = [common*(b-y)/(b-t) for t,b,(_,y) in
              itertools.product([top-2, top+2],[base-2, base+2],points)]
        report(name, str((top, base)), '视点高度', hh)
    report('四椅与写字台两端', '', '视点高度', heights)
    eye = median(heights)
    for name, a, b, c, d in sections:
        def measure(x,y,h):
            return h*((b-x)/(d-y) - (a-x)/(c-y))
        widths = [measure(x, y, h) for (x,y),h in itertools.product(points, heights)]
        report(name, str((a,c,b,d)), '横向间距', widths)
        print(name, round(measure(u,horizon,eye), 3), 'm')
    print('viewpoint',round(eye,3),'m · horizon',round(horizon,2),'px · plan',round(span,3),'m')
    data = out.getvalue().encode('utf-8-sig')
    target = here/'622-alcove.csv'
    if '--write' in sys.argv:
        target.write_bytes(data)
    assert target.read_bytes() == data


if __name__ == '__main__':
    calculate()

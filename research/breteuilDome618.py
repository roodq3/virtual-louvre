"""Direction and pixel calibration for MNR 572. No architectural heights
are derived from the picture's perspective. Positive Y in the JPEG is down.
"""
import argparse
import csv
import math
from io import StringIO
from pathlib import Path
from breteuil618 import read, jpeg

# Direct readings on plate 1 (584 x 650). At the lower edge of the dome,
# the inner boundary of the ring of mouldings roughly meets the balustrade.
# The centres of the eight arches and the painted figures are independent.
arches = [
    ('北', (518, 324), (535, 244), (535, 408), '红色帷幕与倚坐人物'),
    ('东北', (455, 485), (538, 440), (439, 548), '白色立像与花饰'),
    ('东', (287, 551), (347, 591), (224, 590), '围栏、果实和悬垂的花环'),
    ('东南', (124, 484), (141, 556), (52, 439), '栏杆前的坐像'),
    ('南', (60, 324), (39, 406), (39, 244), '两尊托举女像和窗'),
    ('西南', (125, 164), (52, 208), (141, 96), '蓝色衣褶和栏杆'),
    ('西', (290, 95), (230, 63), (349, 63), '花环和悬垂的红色织物'),
    ('西北', (455, 164), (437, 98), (540, 210), '云雾与浅色衣褶'),
]
# Horizontal and vertical bounds of the three concentric bands.
bands = [('天空内缘', 226, 260, 357, 388),
         ('中心环外缘', 210, 243, 372, 405),
         ('栏杆外金线', 129, 161, 453, 487)]


def verify(folder, write):
    sources = {r['复核图序']: r for r in read('images') if r['ARK'] == 'cl010074461'}
    plates = read('dome')
    assert {r['图序'] for r in plates} == sources.keys() and len(plates) == 6
    assert plates[0]['SHA-256'] == read('comparison')[0]['首图 SHA-256']
    for r in plates:
        source = sources[r['图序']]
        assert (r['馆图'], r['署名']) == (source['图片网址'], source['复核署名'])
        if folder:
            name = 'cl010074461' + ('' if r['图序'] == '1' else '-' + r['图序']) + '.jpg'
            path = folder / name
            if r['图序'] == '1' or path.is_file():
                jpeg(path, r, 'SHA-256')
    u = sum(a+c for _, a, _, c, _ in bands)/(2*len(bands))
    v = sum(b+d for _, _, b, _, d in bands)/(2*len(bands))
    lines = [['方向', '拱顶像素X', '拱顶像素Y', '一端X', '一端Y', '另一端X', '另一端Y',
              '偏北顺时针度', '距中心像素', '拱口投影宽像素', '方向线索']]
    for i, (name, (x, y), a, b, note) in enumerate(arches):
        angle = math.degrees(math.atan2(y-v, x-u))
        deviation = (angle-45*i+180) % 360 - 180
        assert abs(deviation) < 2.5
        lines.append([name, x, y, *a, *b, round(45*i+deviation, 2),
                      round(math.hypot(x-u, y-v), 2), round(math.dist(a, b), 2), note])
    output = StringIO()
    csv.writer(output).writerows(lines)
    path = Path(__file__).with_name('618-arches.csv')
    data = output.getvalue().encode('utf-8-sig')
    if write:
        path.write_bytes(data)
    assert path.read_bytes() == data
    print('Centre of sky and two mouldings', round(u, 2), round(v, 2))
    print(output.getvalue())


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--photos', type=Path)
    ap.add_argument('--write', action='store_true')
    args = ap.parse_args()
    verify(args.photos, args.write)

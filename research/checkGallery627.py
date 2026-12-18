"""Check the catalogue, photographic references and projected hang in room 627.

The two files are independent oblique views. Coordinates in the output belong
to a plane through the seven hanging plates. No room origin is assumed.
"""
import argparse
import csv
from hashlib import sha256
from io import StringIO
from math import hypot, sqrt
from pathlib import Path
import random
import re
from statistics import mean

here = Path(__file__).resolve().parent
shelf_edges = {
    '77270471': (519, 743, 829, 698),
    '291814': (839, 418, 1054, 468),
}
order = ['OA 7188', 'R 761', 'R 763', 'OA 7193', 'TH 1166', 'TH 1168', 'OA 7621']


def read(suffix):
    with (here / f'627-{suffix}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def verify(folder):
    def check_file(name, row, prefix=''):
        assert len(bytes.fromhex(row['SHA-256'])) == 32
        if folder:
            from PIL import Image
            p = folder / (name + '.jpg')
            assert sha256(p.read_bytes()).hexdigest() == row['SHA-256'], name
            with Image.open(p) as image:
                assert image.format == 'JPEG'
                assert tuple(int(row[prefix+k+'像素']) for k in '宽高') == image.size
                image.verify()

    art = {r['ARK']: r for r in read('audit')}
    first = {r['ARK']: r for r in read('images') if r['复核图序'] == '1'}
    recent = [r['复核位置'] for r in art.values() if 'Salle 627 ' in r['复核位置']]
    assert len(recent) == 114
    assert [sum(s.endswith('Vitrine 8'+k) for s in recent) for k in 'ABC'] == [2, 4, 106]
    seen = read('seen')
    assert set(art) == set(first) == {r['ARK'] for r in seen}
    assert len(art) == len(seen) == 117
    for r in seen:
        a = r['ARK']
        assert r['馆藏号'] == art[a]['馆藏号'] and r['复核图序'] == '1'
        assert r['馆方链接'] == first[a]['图片网址'] and r['署名'] == first[a]['复核署名']
        check_file(a, r, '图版')
    refs = {r['照片编号']: r for r in read('photos')}
    assert len(refs) == 8
    for k, r in refs.items():
        check_file('MG8759' if k == '291814' else k, r)
    intros = read('readings')
    assert len(intros) == len(art) and {r['ARK'] for r in intros} == set(art)
    for r in intros:
        base = art[r['ARK']]
        assert all(r[k] == base[k] for k in ('馆藏号', '馆方档案'))
        for language, pattern in [('中文', r'[一-鿿]'), ('英文', r'[a-z]')]:
            for field in ['名称', '导读']:
                assert re.search(pattern, r[language + field])
        if r['中文导读'].startswith('这只旅行用瓶高'):
            size = re.search(r'Hauteur ([0-9,]+) cm', base['尺寸'])[1].replace(',', '.')
            assert f'高 {size} 厘米' in r['中文导读']
            assert f'is {size} centimetres' in r['英文导读']
    spots = read('sightings')
    assert len(spots) == len({(r['ARK'], r['照片编号']) for r in spots})
    for r in spots + read('plates'):
        a, k = r['ARK'], r['照片编号']
        assert r['馆藏号'] == art[a]['馆藏号']
        assert art[a]['2025年6月位置'].endswith('Vitrine ' + r.get('柜号', '8C'))
        assert k in shelf_edges
        for col, border in [('x', '宽'), ('y', '高'), ('左缘X', '宽'), ('右缘X', '宽'),
                            ('上缘Y', '高'), ('下缘Y', '高')]:
            if r.get(col):
                assert 0 < int(r[col]) < int(refs[k][border+'像素'])
    print(len(seen), 'catalogue images,', len(refs), 'photographs and', len(spots), 'sightings')
    return {r['馆藏号']: r for r in art.values()}


def line(points):
    # Least-squares fit of a linear field in image abscissa.
    xs, ys = zip(*points)
    x0, y0 = mean(xs), mean(ys)
    slope = sum((x-x0)*(y-y0) for x, y in points) / sum((x-x0)**2 for x in xs)
    return slope, lambda x: y0 + (x-x0)*slope


def measure(values, shelf):
    # Assume the case uprights project vertically. On a vertical plane the
    # square root of horizontal scale and the vertical scale are both linear
    # in u. The upper shelf provides the direction of one horizontal line.
    left, a, right, b = shelf
    slope = (b-a)/(right-left)
    boxes = {k: ((l+r)/2, (u+d)/2, r-l, d-u, dia) for k, (l,r,u,d,dia) in values.items() if l}
    _, h = line([(x, sqrt(w/dia)) for x,y,w,t,dia in boxes.values()])
    v_slope, v = line([(x, t/dia) for x,y,w,t,dia in boxes.values()])
    level = lambda x: a + slope*(x-left)
    for _ in range(3):
        # The observed vertical extent includes the skew of each projected
        # circle. Subtract the squared contribution from its horizontal axis.
        corrected = []
        for x, y, w, t, dia in boxes.values():
            tilt = slope - v_slope * (level(x)-y)/v(x)
            corrected.append((x, sqrt(t*t - (w*tilt)**2) / dia))
        v_slope, v = line(corrected)
    if 3 in values and not values[3][0]:
        # The museum photograph clips the left edge of R 763.
        _, r, u, d, dia = values[3]
        x = r
        for _ in range(6):
            x = r - h(x)**2 * dia/2
        boxes[3] = x, (u+d)/2, 0, d-u, dia
    centre, yc = boxes[4][:2]
    ref = (level(centre)-yc)/v(centre)
    return {k: ((x-centre)/(h(x)*h(centre)), (level(x)-y)/v(x)-ref)
            for k, (x,y,*_) in boxes.items()}


def calculate(art):
    raw = {k: {} for k in shelf_edges}
    for r in read('plates'):
        inv, i = r['馆藏号'], int(r['从左至右'])
        assert order[i-1] == inv
        size = re.search(r'Diamètre ([\d,]+) cm', art[inv]['尺寸'])
        dia = float(size[1].replace(',', '.'))
        box = [float(r[key] or 0) for key in ['左缘X', '右缘X', '上缘Y', '下缘Y']]
        assert box[0] < box[1] and box[2] < box[3]
        raw[r['照片编号']][i] = [*box, dia]
    assert len(read("plates")) == 11
    assert set(raw['291814']) == set(range(3, 8)) and set(raw['77270471']) == set(range(1, 7))
    fits = {k: measure(r, shelf_edges[k]) for k, r in raw.items()}
    rng = random.Random(627)
    def shift(vals):
        return [(x + rng.uniform(-2, 2) if x else 0) for x in vals]
    tests = {k: [measure({i: [*shift(b[:4]), b[4]] for i,b in r.items()}, shift(shelf_edges[k]))
                 for _ in range(300)] for k, r in raw.items()}
    out = StringIO(newline='')
    add = csv.writer(out).writerow
    add(['从左至右','馆藏号','照片编号','相对横距厘米','相对高度厘米','扰动最大位移厘米','两图坐标差厘米'])
    comparisons = []
    for i, name in enumerate(order, 1):
        coords = {k: f[i] for k, f in fits.items() if i in f}
        err = ''
        if len(coords) == 2 and i != 4:
            (x,y), (u,v) = coords.values()
            err = round(hypot(x-u, y-v), 2)
            comparisons.append(err)
        for k, (x,y) in coords.items():
            jitter = max(hypot(t[i][0]-x,t[i][1]-y) for t in tests[k])
            add([i,name,k,round(x,2),round(y,2),round(jitter,2),err])
    print('Three non-anchor plate differences in cm', comparisons)
    return out.getvalue().encode('utf-8-sig')


if __name__ == '__main__':
    args = argparse.ArgumentParser()
    args.add_argument('--photos', type=Path)
    args.add_argument('--write', action='store_true')
    opts = args.parse_args()
    data = calculate(verify(opts.photos))
    out = here / '627-projection.csv'
    if opts.write:
        out.write_bytes(data)
    assert data == out.read_bytes()

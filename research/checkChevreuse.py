"""Check the catalogue, local source images and the separate placement evidence for room 622."""
from collections import Counter
from pathlib import Path
import csv
import hashlib
import io
import re
import sys

here = Path(__file__).resolve().parent


def rows(name):
    with (here / f'622-{name}.csv').open(encoding='utf-8-sig', newline='') as source:
        return list(csv.DictReader(source))


def audit():
    a = {r['ARK']: r for r in rows('audit')}
    assert len(a) == len(rows('audit')) == 37
    gallery = {ark for ark, r in a.items() if 'Salle 622 ' in r['复核位置']}
    assert set(a) - gallery == {'cl010113122'} and 'Salle 610 ' in a['cl010113122']['复核位置']
    notes = rows('readings')
    assert len(notes) == len(gallery) == 36 and {r['ARK'] for r in notes} == gallery
    for r in notes:
        assert all(r.values()) and r['馆藏号'] == a[r['ARK']]['馆藏号']
        assert r['馆方档案'] == a[r['ARK']]['馆方档案']
        assert not re.search('待核|偏差|校准|估位|建模|坐标|开发|图序', r['中文导读'] + r['英文导读'])
    sources = {(r['ARK'], r['复核图序']): r for r in rows('images')}
    assert len(sources) == len(rows('images')) == 190
    assert {r for r in a if (r, '1') not in sources} == {'cl010420504'}
    refs = {}
    for r in rows('references'):
        key = (r['编号'], r['图序'] or '1')
        assert key not in refs
        refs[key] = r
        path = here / r['存放位置']
        assert hashlib.sha256(path.read_bytes()).hexdigest() == r['SHA-256'], path
        if r['记录或照片'] == '馆方图':
            assert r['编号'] in gallery
            assert r['馆方图或照片'] == sources[key]['图片网址']
            assert r['署名'].strip() == sources[key]['复核署名'].strip()
    assert len(refs) == 53
    assert {k for k, _ in refs if k.startswith('cl')} == gallery - {'cl010420504'}
    linked = set()
    status = {}
    for p in rows('landmarks'):
        keys = p['ARK（候选组）'].split(' | ')
        linked.update(keys)
        assert [a[k]['馆藏号'] for k in keys] == p['馆藏号（候选组）'].split(' | ')
        for k in keys:
            assert status.setdefault(k, p['判定']) == p['判定'] or '历史' in (p['判定'], status[k])
        if p['照片编号'] == '-':
            assert p['判定'] in ('待核', '已转移') and p['横纵像素（自左上）'] == '-'
            continue
        r = refs[p['照片编号'], p['图序']]
        points = p['横纵像素（自左上）'].split()
        assert 1 <= len(points) <= len(keys)
        if len(keys) > 1:
            assert p['判定'] == '组内待分'
        for xy in points:
            x, y = map(int, xy.split(','))
            assert 0 <= x < int(r['宽像素']) and 0 <= y < int(r['高像素'])
    assert linked == set(a)
    print('622 · 37 records, 36 bilingual readings, 53 checked photographs', dict(Counter(status.values())))
    return {v['馆藏号']: v for v in a.values()}


def scale(records):
    # Coordinates on the *front face* of the white clock base and centres
    # of the vase feet. Never use an outer edge that includes the return
    # of the clock base in an oblique view. The 2018 clock is cropped.
    def cm(number, axis):
        text = records[number]['尺寸']
        return float(re.search(axis + r' ([\d,]+) cm', text)[1].replace(',', '.'))

    width = cm('OA 6880', 'Largeur')
    height = cm('OA 6880', 'Hauteur')
    vase = cm('OA 5188 1', 'Hauteur')
    assert vase == cm('OA 5188 2', 'Hauteur')
    out = io.StringIO()
    grid = csv.writer(out)
    grid.writerow(('图版版权年或拍摄年', '照片', '图序', '钟座左X', '钟座右X', '左瓶X', '右瓶X',
                   '左瓶相对钟心厘米', '右瓶相对钟心厘米', '两瓶轴距厘米', '横向每米像素',
                   '壁炉台面宽厘米', '钟高像素', '左瓶高像素', '右瓶高像素', '左瓶高度差厘米', '右瓶高度差厘米'))
    for year, ref, n, l, r, u, v, span, h, hl, hr in [
        (2016, 'cl010115582', 6, 307, 459, 237, 531, 419, 165, 113, 115),
        (2018, 'cl010492041', 1, 549, 949, 441, 1052, 1187, 0, 0, 0),
        (2022, '116085242', 1, 172, 687, 58, 856, 0, 600, 411, 458),
    ]:
        k, center = width / (r - l), (r + l) / 2
        values = [(u - center) * k, (v - center) * k, (v - u) * k, 100 / k,
                  span * k if span else '', h or '', hl or '', hr or '',
                  hl * height / h - vase if h else '', hr * height / h - vase if h else '']
        assert 105 < values[2] < 145
        grid.writerow([year, ref, n, l, r, u, v] + [round(t, 2) if t != '' else '' for t in values])
    path = here / '622-mantel.csv'
    data = out.getvalue().encode('utf-8-sig')
    if '--write' in sys.argv:
        path.write_bytes(data)
    assert path.read_bytes() == data


if __name__ == '__main__':
    scale(audit())


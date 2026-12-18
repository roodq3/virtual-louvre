"""Check the Nile room source inventory and estimate the long case from the 2019 view."""
from pathlib import Path
import argparse
from collections import Counter
from functools import lru_cache
import csv
import gzip
import hashlib
import json
import re
from statistics import median

HERE = Path(__file__).resolve().parent


def table(suffix):
    with (HERE / ('336-' + suffix + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def fraction(x):
    # Front of the 2019 showcase, resized proportionally to 1100 x 825.
    # A projective map on one line. This is not a measurement of depth.
    y = (x - 50) / (1032 - 50)
    return y / (1 + convergence * (1 - y))


def inverse_fit(j, x):
    # Fit the shift from four internal glass joints at nominal fifths.
    t, y = j / 5, (x - 50) / (1032 - 50)
    return (y - t) / (t * (1 - y))


convergence = median(inverse_fit(i, x) for i, x in enumerate([359, 600, 775, 920], 1))


@lru_cache(maxsize=1)
def catalogue(prefix):
    with gzip.open(HERE.parent / 'public/catalog' / (prefix + '.json.gz')) as source:
        return json.load(source)


def check(photos=None):
    with gzip.open(HERE.parent / 'public/archive.json.gz') as f:
        data = json.load(f)
    old = {r['ark']: r for r in data['rows'] if data['places'][r['ref']]['key'] == '0_50'}
    records = table('audit')
    assert len(old) == len(records) == 138
    by_ark = {r['ARK']: r for r in records}
    assert old.keys() == by_ark.keys()
    assert all(r['复核位置'] == r['2025年6月位置'] and 'Salle 336 ' in r['复核位置'] for r in records)
    cases = Counter(int(r['复核位置'].split('Vitrine ')[1]) for r in records)
    assert dict(cases) == {1: 1, 2: 62, 3: 2, 4: 4, 5: 4, 6: 1, 7: 64}
    print('138 location records agree across 7 cases', sorted(cases.items()))
    images = table('image-index')
    assert len(images) == 442
    assert len(set((v['ARK'], v['图像链接']) for v in images)) == len(images)
    assert Counter(v['复核'] for v in images) == {'新图': 6, '同序': 424, '顺序更新': 2, '仅旧档': 10}
    for a, w in by_ark.items():
        refs = catalogue(a[:-3])[a]['image']
        rows = [v for v in images if v['ARK'] == a]
        for col, size in [('旧图序', '2025年馆图数'), ('馆方图序', '复核馆图数')]:
            order = sorted(int(v[col]) for v in rows if v[col])
            assert order == list(range(1, int(w[size]) + 1)), a
        for v in rows:
            if v['旧图序']:
                ref = refs[int(v['旧图序']) - 1]
                assert v['图像链接'] == ref["urlImage"]
                assert v['旧署名'] == ref["copyright"]
            if v['馆方图序']:
                assert v['馆方署名']
                if v['馆方图序'] == '1':
                    assert v['图像链接'] == w['馆方主图']
    print('436 historical links, 432 current links, 442 distinct photographs per record')
    observations = table('observations')
    texts = table('readings')
    assert len(observations) == len(texts) == 13
    selected = {v['ARK'] for v in observations}
    assert selected == {v['ARK'] for v in texts} and len(selected) == 13
    assert all(v['中文介绍'] and v['英文介绍'] and '±' not in str(v) for v in texts)
    lengths = []
    for v in observations:
        a = v['ARK']
        assert by_ark[a]['复核位置'].endswith(v['展柜'])
        assert 0 < int(v['2021横']) < 1500 and 0 < int(v['2021纵']) < 1000
        if v['2019左端']:
            assert v['展柜'] == 'Vitrine 2'
            l, r = float(v['2019左端']), float(v['2019右端'])
            assert l < float(v['2019横']) < r
            match = re.search(r'Longueur ([\d,]+) cm', by_ark[a]['尺寸'])
            m = float(match.group(1).replace(',', '.')) / 100
            lengths.append(m / (fraction(r) - fraction(l)))
            print(v['馆藏号'], 'long-axis fraction %.3f, inferred case length %.3f m' %
                  (fraction((l + r) / 2), lengths[-1]))
    assert len(lengths) == 7
    print('Median %.3f m, range %.3f to %.3f' % (median(lengths), min(lengths), max(lengths)))
    plates = table('selected-photos')
    assert len(plates) == 208
    keys = {(v['ARK'], v['馆方图序']): v['图像链接'] for v in images
            if v['馆方图序'] and (v['馆方图序'] == '1' or v['ARK'] in selected)}
    assert keys == {(v['ARK'], v['图序']): v['馆方图像'] for v in plates}
    linked = table('archive')
    assert len(linked) == 125 and len(texts) == 13
    readings = {w['ARK']: w for w in linked + texts}
    assert readings.keys() == by_ark.keys()
    sources = {(r['ARK'], r['图像链接']): r for r in images}
    photoset = table('plates')
    assert len(photoset) == 442
    assert {(r['ARK'], r['来源']) for r in photoset} == sources.keys()
    base = HERE.parent / 'src/rooms/nile'
    archive = json.loads((base / 'nileArchive.json').read_text())
    art = json.loads((base / 'nileArt.json').read_text())
    views = json.loads((base / 'nileViews.json').read_text())
    entries = {**archive, **{r['ark']: r for r in art}}
    assert entries.keys() == readings.keys()
    for a, v in entries.items():
        w = readings[a]
        assert v['title'] == [w['中文名'], w['英文名']]
        assert v['description'] == [w['中文介绍'], w['英文介绍']]
        assert not re.search('±|复核|误差|推算|开发|偏差', ''.join(v['description']))
    locations = table('model')
    assert len(locations) == 13 and {r['ARK'] for r in locations} == selected
    for r in photoset:
        a, k = r['ARK'], int(r['导览图序'])
        src = sources[a, r['来源']]
        assert (src['馆方署名'] or src['旧署名']) == r['署名']
        assert (src['馆方图序'], src['旧图序']) == (r['馆方图序'], r['旧图序'])
        if k > 1:
            image = views[a][k - 2]
            assert image['source'] == r['来源'] and image['credit'] == r['署名']
            assert r['本地路径'] == 'views/' + image['file'] + '.jpg'
        else:
            assert r['来源'] == by_ark[a]['馆方主图']
        path = HERE.parent / 'public' / r['本地路径']
        assert hashlib.sha256(path.read_bytes()).hexdigest() == r['SHA-256'], path
    print('138 bilingual descriptions, 13 placements and 442 credited photographs checked')
    if photos:
        for v in plates:
            path = photos / (v['ARK'] + '-' + str(int(v['图序']) - 1) + '.jpg')
            assert v['SHA-256'] == hashlib.sha256(path.read_bytes()).hexdigest()
        print('208 files matched to the 138 covers and the 13 studies')
        from PIL import Image
        covers = table('covers')
        assert {v['ARK'] for v in covers} == by_ark.keys()
        assert len(covers) == len(old)
        for v in covers:
            path = photos / (v['ARK'] + '-0.jpg')
            assert v['图像链接'] == by_ark[v['ARK']]['馆方主图']
            assert v['SHA-256'] == hashlib.sha256(path.read_bytes()).hexdigest()
            with Image.open(path) as img:
                assert img.size == (int(v['宽']), int(v['高']))
                img.verify()
        print('138 primary images checked')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--photos', type=Path)
    check(parser.parse_args().photos)


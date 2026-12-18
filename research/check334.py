"""Verify the room 334 study against the catalogue shipped with the project.

Checks the 167 installed plates. Pass the original download directory to
also check the separate copies of the 75 covers by SHA-256.
"""
import csv
import gzip
import hashlib
import json
import sys
from collections import Counter
from pathlib import Path
from statistics import median
from component_path import component_path

root = Path(__file__).resolve().parent


def table(name):
    with (root / f'334-{name}.csv').open(newline='', encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))


def indexed(name):
    rows = table(name)
    by_id = {r['ARK']: r for r in rows}
    assert len(by_id) == len(rows)
    return by_id


def survey(media=None):
    work, covers, texts = map(indexed, ('audit', 'covers', 'readings'))
    pins, plates = indexed('observations'), table('image-index')
    assert hashlib.sha256((root / 'CD201334.jpg').read_bytes()).hexdigest() == (
        'a468405f7fa89a114ca2130cb9bda16b2603f0cb5fef8fd2fb426d124ba91204')
    with (root.parent / 'reports/Louvre-archive.csv').open(encoding='utf-8-sig', newline='') as f:
        hall = [r for r in csv.DictReader(f) if r['模型图区'] == '0_48']
    assert len(hall) == 623
    selection = {r['ARK'] for r in hall if r['馆方具体位置'].split(', ')[-1] in
                 ('Vitrine 8', 'Vitrine 10', 'Vitrine 1', 'Hors vitrine')}
    assert len(selection) == 75
    assert selection == work.keys() == texts.keys() == covers.keys()
    assert {a for a, r in work.items() if r['复核位置'] != r['2025年6月位置']} == {
        'cl010006380', 'cl010008789'}
    assert work['cl010006380']['复核位置'] == 'non exposé'
    assert 'Marseille' in work['cl010008789']['复核位置']
    assert len(plates) == len({(p['ARK'], p['图像链接']) for p in plates}) == 167
    assert sum(bool(p['旧图序']) for p in plates) == 154
    assert {p['ARK'] for p in plates} == selection
    previous = None
    for a in sorted(selection):
        shard = a[:-3]
        if previous != shard:
            with gzip.open(root.parent / 'public/catalog' / (shard + '.json.gz')) as f:
                records = json.load(f)
            previous = shard
        old = records[a]
        r, c, t = work[a], covers[a], texts[a]
        assert old['currentLocation'] == r['2025年6月位置']
        link = 'https://collections.louvre.fr/en/ark:/53355/' + a
        assert t['馆方档案'] == r['馆藏档案'] == link
        assert r['馆方数据'] == link + '.json'
        assert all(t.values()) and not any(s in str(t) for s in ('预留', '误差', '待核', '±'))
        assert c['馆藏号'] == t['馆藏号'] == r['馆藏号'].split(' | ')[0]
        images = [p for p in plates if p['ARK'] == a]
        assert {int(p['旧图序']): (p['图像链接'], p['旧署名']) for p in images if p['旧图序']} == {
            j: (v['urlImage'], v['copyright']) for j, v in enumerate(old['image'], 1)}
        new = {int(p['馆方图序']): p for p in images if p['馆方图序']}
        assert sorted(new) == list(range(1, int(r['复核馆图数']) + 1))
        assert new[1]['图像链接'] == c['来源'] == r['馆方主图']
        assert new[1]['馆方署名'] == c['署名'] == r['署名']
        assert max(int(c[k]) for k in ('宽像素', '高像素')) >= 1000
        if media:
            assert hashlib.sha256((media / (a + '-0.jpg')).read_bytes()).hexdigest() == c['SHA-256']
    evidence = {v['页面编号']: v for v in table('evidence')}
    assert Counter(p['展柜'] for p in pins.values()) == {'8': 14, '10': 29}
    for a, p in pins.items():
        r = work[a]
        assert r['复核位置'].endswith('Vitrine ' + p['展柜'])
        assert p['馆方高度cm'] == r['高度cm']
        assert p['馆藏号'] == texts[a]['馆藏号']
        assert p['参照图编号'] in evidence
        assert 0 < int(p['参照横']) < int(p['参照宽'])
        assert 0 < int(p['参照纵']) < int(p['参照高'])
        if p['馆方横']:
            assert 0 < int(p['馆方横']) < 2200 and 0 < int(p['馆方纵']) < 1562
        else:
            assert a in ('cl010006165', 'cl010022869') and not p['馆方纵']
    verify_installation(texts, plates, pins)
    print('334 study checked, 75 records, 167 image links,', len(pins), 'photo observations')
    # Derive scales only from roughly coplanar upright objects, in pixels per metre.
    slab = [pins['cl010' + s] for s in
            ('006167','006878','008469','009852','011690','011724','015953','024401')]
    print('8 front panel px/m (1300 wide reference)', round(median(
          100 * int(s['参照可见高']) / float(s['馆方高度cm']) for s in slab)))
    for s, h in [('013749', 165), ('006636', 97), ('010098', 76), ('008796', 50)]:
        r = pins['cl010' + s]
        print('10 oblique photo px/m near', r['馆藏号'], round(100*h/float(r['馆方高度cm'])))


def verify_installation(texts, photos, pins):
    def load(name):
        return json.loads((component_path((name + '.json'))).read_text(encoding='utf8'))

    art = {r['ark']: r for r in load('craftArt')}
    archive, views = load('craftArchive'), load('craftViews')
    models = indexed('model')
    assert len(art) == 30 and models.keys() == art.keys()
    assert len(archive) == 45 and (archive.keys() | art.keys()) == texts.keys()
    assert art.keys() <= pins.keys()
    assert all(pins[a]['把握'] in ('高', '较高') for a in art)
    for a, obj in art.items():
        p, m = pins[a], models[a]
        assert m['馆藏编号'] == obj['inv'] == p['馆藏号']
        assert m['定位'].startswith(p['展柜'] + ' 号柜')
        for axis, dim, percent in [('横','宽','取点横向百分比'),('纵','高','取点纵向百分比')]:
            if p['展柜'] == '8':
                target = int(p['参照' + axis]) / int(p['参照' + dim])
            else:
                target = int(p['馆方' + axis]) / (2200 if axis == '横' else 1562)
            assert abs(float(m[percent]) / 100 - target) < 0.000001, (a, percent)
    lines = table('plates')
    assert len(lines) == len(photos) == 167
    lookup = {(r['ARK'], r['馆方图序']): r for r in photos}
    assert len(lookup) == len(lines)
    for a, text in texts.items():
        item = art.get(a) or archive[a]
        assert item['title'] == [text['中文名'], text['英文名']]
        assert item['description'] == [text['中文介绍'], text['英文介绍']]
        cover = f"art/{art[a]['id']}" if a in art else f'objects/{a}'
        paths = [cover] + ['views/' + v['file'] for v in views.get(a, [])]
        for i, path in enumerate(paths):
            row = next(r for r in lines if r['ARK'] == a and int(r['馆方图序']) == i + 1)
            expected = lookup.pop((a, str(i+1)))
            assert row['来源'] == expected['图像链接'] and row['署名'] == expected['馆方署名']
            if i or a in art:
                ref = views[a][i-1] if i else item
                assert ref['credit'] == row['署名'] and ref['source'] == row['来源']
            file = root.parent / 'public' / (path + '.jpg')
            assert hashlib.sha256(file.read_bytes()).hexdigest() == row['SHA-256'], path
    assert not lookup


if __name__ == '__main__':
    survey(Path(sys.argv[1]) if len(sys.argv) > 1 else None)

"""Check the five further room 334 studies against the shipped 2025 archive.

Optional arguments point to the original museum plate and room photograph
directories. These study files do not assign any new 3D coordinates.
"""
from collections import Counter
from itertools import groupby
from pathlib import Path
import csv
import gzip
import hashlib
import json
import sys
from component_path import component_path

base = Path(__file__).resolve().parent


def rows(path):
    with path.open(encoding='utf-8-sig', newline='') as stream:
        yield from csv.DictReader(stream)


def check(group, archive, room_photos, plates=None):
    def table(name):
        return list(rows(base / f'334-{group}-{name}.csv'))

    def indexed(name):
        data = table(name)
        index = {r['ARK']: r for r in data}
        assert len(index) == len(data)
        return index

    numbers = set(group)
    selected = {a for a, c in archive.items() if c in numbers}
    audit, covers, marks = map(indexed, ('audit', 'covers', 'observations'))
    images = table('image-index')
    ledger = table('plates')
    assert selected == audit.keys() == covers.keys()
    assert set(marks) <= selected
    assert [len(audit), len(marks), len(images)] == ([74, 42, 190] if group == '7' else [57, 40, 266])
    assert len(ledger) == len(images)
    assert len({(r['ARK'], r['来源']) for r in ledger}) == len(ledger)
    links = {(r['ARK'], r['图像链接']): r for r in images}
    assert len(links) == len(images)
    assert Counter(r['复核'] for r in images) == (
        {'同序': 179, '顺序更新': 7, '新图': 4} if group == '7'
        else {'同序': 194, '顺序更新': 21, '新图': 44, '仅旧档': 7})
    assert Counter(r['把握'] for r in marks.values()) == (
        {'高': 36, '较高': 4, '待核': 2} if group == '7' else {'高': 29, '较高': 9, '待核': 2})

    for shard, keys in groupby(sorted(audit), lambda key: key[:-3]):
        with gzip.open(base.parent / 'public' / 'catalog' / (shard + '.json.gz')) as f:
            history = json.load(f)
        for a in keys:
            r, old = audit[a], history[a]
            assert r['馆藏档案'] == 'https://collections.louvre.fr/en/ark:/53355/' + a
            assert r['馆方数据'] == r['馆藏档案'] + '.json'
            assert old['currentLocation'] == r['2025年6月位置']
            assert r['复核位置'] == (r['2025年6月位置'] if r['复核分类'] == '同厅' else 'non exposé')
            photos = [v for v in images if v['ARK'] == a]
            before = {int(v['旧图序']): (v['图像链接'], v['旧署名']) for v in photos if v['旧图序']}
            assert before == {i: (v['urlImage'], v['copyright']) for i, v in enumerate(old['image'], 1)}
            assert len(before) == int(r['2025年馆图数'])
            after = {int(v['馆方图序']): v for v in photos if v['馆方图序']}
            assert sorted(after) == list(range(1, 1 + int(r['复核馆图数'])))
            assert after[1]['图像链接'] == r['馆方主图'] == covers[a]['来源']
            assert after[1]['馆方署名'] == r['署名'] == covers[a]['署名']

    for v in ledger:
        a = v['ARK']
        link = links.pop((a, v['来源']))
        assert v['署名'] == (link['馆方署名'] or link['旧署名'])
        assert all(v[k] == link[k] for k in ('馆方图序', '旧图序', '馆藏号'))
        assert len(v['SHA-256']) == 64 and int(v['宽像素']) > 0 and int(v['高像素']) > 0
        if v['馆方图序'] == '1':
            assert all(v[k] == covers[a][k] for k in ('SHA-256', '宽像素', '高像素'))
        if plates:
            order = v['馆方图序']
            part = str(int(order) - 1) if order else 'old' + str(int(v['旧图序']) - 1)
            file = plates / f'{a}-{part}.jpg'
            assert hashlib.sha256(file.read_bytes()).hexdigest() == v['SHA-256'], file
    assert not links
    for a, p in marks.items():
        assert p['馆藏号'] == audit[a]['馆藏号'].split(' | ')[0]
        assert p['复核分类'] == audit[a]['复核分类'] and p['馆方高度cm'] == audit[a]['高度cm']
        assert p['展柜'] == archive[a]
        ref = room_photos[p['参照图编号']]
        assert int(ref['宽']) * int(p['参照高']) == int(ref['高']) * int(p['参照宽'])
        assert 'display case ' + str(int(p['展柜'])).zfill(2 if p['展柜'] in '346' else 1) + '-' in ref['文件']
        assert 0 <= int(p['左']) < int(p['取点横']) < int(p['右']) <= int(p['参照宽'])
        assert 0 <= int(p['上']) < int(p['取点纵']) < int(p['下']) <= int(p['参照高'])
    if group == '7':
        check_stones(ledger,indexed('readings'),marks,indexed('model'))
    if group in ('7','2346'):
        texts = indexed('readings')
        assert texts.keys() == selected
        for a, t in texts.items():
            assert t['馆方档案'] == audit[a]['馆藏档案']
            assert t['馆藏号'] == audit[a]['馆藏号'].split(' | ')[0]
            assert all(t.values()) and not any(k in str(t) for k in ('±', '待核', '展位', '误差', '像素'))
    withheld = {a for a, r in marks.items() if r['复核分类'] != '同厅' or r['把握'] == '待核'}
    assert len(withheld) == (2 if group == '7' else 6)
    print('Cases', ', '.join(group), len(selected), 'records,', len(ledger), 'photos,',
          len(marks), 'observations,', len(withheld), 'withdrawn or uncertain')
    return selected


def check_stones(plates, notes, marks, model):
    def data(name):
        return json.loads((component_path(('atelier' + name + '.json'))).read_text())
    def digest(path):
        return hashlib.sha256((base.parent / 'public' / (path + '.jpg')).read_bytes()).hexdigest()
    objects = {w['ark']:w for w in data('Art')}
    archive, views = data('Archive'), data('Views')
    assert len(objects) == 40 and len(archive) == 34 and not (archive.keys() & objects.keys())
    assert notes.keys() == objects.keys() | archive.keys()
    assert objects.keys() == model.keys() == {a for a, p in marks.items() if p['把握'] != '待核'}
    for a, r in notes.items():
        w = objects.get(a) or archive[a]
        assert w['title'] == [r['中文名'], r['英文名']]
        assert w['description'] == [r['中文介绍'], r['英文介绍']]
        if a in objects:
            assert str(w['plate']) == marks[a]['参照图编号'] == model[a]['参照图编号']
            assert w['mark'] == [int(marks[a][s]) for s in ('取点横','取点纵','左','上','右','下')]
            assert model[a]['互动入口'] == '?art=' + str(w['id'])
            assert w['inv'] == r['馆藏号']
        images = [p for p in plates if p['ARK'] == a]
        assert len(images) == 1 + len(views.get(a,[]))
        for i,p in enumerate(images):
            v = views[a][i-1] if i else w
            if i or a in objects:
                assert [v['credit'],v['source']] == [p['署名'],p['来源']]
                assert v['pixels'] == [int(p['宽像素']),int(p['高像素'])]
            if i:
                name = 'views/' + v['file']
            elif a in objects:
                name = 'art/' + str(w['id'])
                assert digest(name+'s') == p['SHA-256']
            else:
                name = 'objects/' + a
            assert digest(name) == p['SHA-256'], name
    print('334 case 7 checked, 74 bilingual entries, 190 local images, 40 installations')


if __name__ == '__main__':
    cases = {r['ARK']: r['馆方具体位置'].split(', Vitrine ')[-1]
             for r in rows(base.parent / 'reports/Louvre-archive.csv') if r['模型图区'] == '0_48'}
    references = {r['页面编号']: r for r in rows(base / '334-evidence.csv')}
    if len(sys.argv) > 2:
        for page, r in references.items():
            f = Path(sys.argv[2]) / (page + '.jpg')
            assert hashlib.sha256(f.read_bytes()).hexdigest() == r['SHA-256'], f
    verified = set()
    for batch in ('2346', '7'):
        verified |= check(batch, cases, references, Path(sys.argv[1]) if len(sys.argv) > 1 else None)
    assert len(verified) == 131
    for table in ('334-9-audit', '334-audit'):
        verified |= {r['ARK'] for r in rows(base / (table + '.csv'))}
    assert len(verified) == 263 and len(cases) == 623
    assert Counter(cases[a] for a in cases.keys() - verified).most_common(2) == [('11', 259), ('12', 100)]
    print('334, 263 distinct records checked across studies. 360 remaining in the historical room.')


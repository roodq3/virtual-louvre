"""Check room 334 case 9 observations. Full plate downloads are optional."""
from collections import Counter
from pathlib import Path
import csv
import gzip
import hashlib
import json
import sys
from component_path import component_path

root = Path(__file__).resolve().parent


def read(name):
    with (root / f'334-9-{name}.csv').open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def indexed(name):
    items = read(name)
    keys = {r['ARK']: r for r in items}
    assert len(keys) == len(items)
    return keys


def check(photos=None):
    records, covers, points, notes = map(indexed, ['audit', 'covers', 'observations', 'readings'])
    panel = indexed('panel')
    with (root.parent / 'reports/Louvre-archive.csv').open(encoding='utf-8-sig', newline='') as f:
        old_ids = {r['ARK'] for r in csv.DictReader(f)
                   if r['模型图区'] == '0_48' and r['馆方具体位置'].endswith(', Vitrine 9')}
    assert len(records) == 57 and old_ids == records.keys() == covers.keys()
    assert len(points) == 31 and panel.keys() == points.keys() <= records.keys() == notes.keys()
    assert Counter(v['把握'] for v in points.values()) == {'高': 28, '较高': 3}
    assert {a for a, p in points.items() if p['馆藏号'] == 'E 22915'} == {
        'cl010008834', 'cl010008836'}
    group = records['cl010035219']['馆藏号']
    assert group == 'N 4595 | IM 4969 | IM 4970 | IM 4971'
    with (root / '334-evidence.csv').open(encoding='utf-8-sig', newline='') as f:
        references = {r['页面编号']: r for r in csv.DictReader(f)}
    for a, p in points.items():
        photo = p['参照图编号']
        assert photo in ('19106482', '19106487', '19106488')
        ref = references[photo]
        assert int(ref['宽']) * int(p['参照高']) == int(ref['高']) * int(p['参照宽'])
        assert panel[a]['陈列照片'] == photo and panel[a]['档案参数'] == '?ark=' + a
        for pos, axis, scale in [('图内横向百分比', '取点横', 750), ('图内纵向百分比', '取点纵', 1000)]:
            assert abs(float(panel[a][pos]) - int(p[axis]) * 100 / scale) < 1e-6
        assert 0 <= int(p['左']) < int(p['取点横']) < int(p['右']) <= 750
        assert 0 <= int(p['上']) < int(p['取点纵']) < int(p['下']) <= 1000
        assert p['馆方高度cm'] == records[a]['高度cm']
        assert p['馆藏号'] == notes[a]['馆藏号'] == records[a]['馆藏号'].split(' | ')[0]
        assert all(notes[a].values()) and notes[a]['馆方档案'] == records[a]['馆藏档案']
        assert not any(k in str(notes[a]) for k in ('±', '待核', '误差', '预留', '取点'))
    images = read('image-index')
    ledger = read('plates')
    assert Counter(r['复核'] for r in images) == {'同序': 123, '新图': 16, '仅旧档': 5, '顺序更新': 4}
    assert len(images) == len(ledger) == 148
    assert len({r['SHA-256'] for r in ledger}) == len({r['来源'] for r in ledger}) == 148
    files = {(r['ARK'], r['来源']): r for r in ledger}
    assert len(files) == len(ledger)
    shard = ''
    for a, r in sorted(records.items()):
        assert r['复核位置'] == r['2025年6月位置']
        if shard != a[:-3]:
            shard = a[:-3]
            with gzip.open(root.parent / 'public/catalog' / (shard + '.json.gz')) as data:
                past = json.load(data)
        assert past[a]['currentLocation'] == r['复核位置']
        assert r['馆藏档案'] == 'https://collections.louvre.fr/en/ark:/53355/' + a
        assert r['馆方数据'] == r['馆藏档案'] + '.json'
        plates = [v for v in images if v['ARK'] == a]
        assert max(max(int(v['宽像素']), int(v['高像素'])) for v in ledger if v['ARK'] == a) >= 1000
        earlier = {int(v['旧图序']): (v['图像链接'], v['旧署名']) for v in plates if v['旧图序']}
        assert earlier == {j: (v['urlImage'], v['copyright']) for j, v in enumerate(past[a]['image'], 1)}
        assert len(earlier) == int(r['2025年馆图数'])
        now = {int(v['馆方图序']): v for v in plates if v['馆方图序']}
        assert sorted(now) == list(range(1, int(r['复核馆图数']) + 1))
        assert now[1]['图像链接'] == r['馆方主图'] == covers[a]['来源']
        assert now[1]['馆方署名'] == r['署名'] == covers[a]['署名']
        for v in plates:
            row = files.pop((a, v['图像链接']))
            assert row['署名'] == (v['馆方署名'] or v['旧署名'])
            assert all(row[k] == v[k] for k in ('旧图序', '馆方图序', '馆藏号'))
            if v['馆方图序'] == '1':
                assert all(covers[a][k] == row[k] for k in ('宽像素', '高像素', 'SHA-256'))
            if photos:
                i = v['馆方图序']
                suffix = str(int(i) - 1) if i else 'old' + str(int(v['旧图序']) - 1)
                path = photos / f'{a}-{suffix}.jpg'
                assert hashlib.sha256(path.read_bytes()).hexdigest() == row['SHA-256'], path
    assert not files
    installed(records, notes, points, panel, ledger, references)
    print('334 case 9 checked, 57 bilingual entries, 148 local images, 30 of 31 observations installed')


def installed(records, notes, points, panel, ledger, references):
    def data(name):
        return json.loads((component_path((name + '.json'))).read_text(encoding='utf-8'))

    def check_photo(path, row):
        file = root.parent / 'public' / (path + '.jpg')
        assert hashlib.sha256(file.read_bytes()).hexdigest() == row['SHA-256'], file

    art = {w['ark']: w for w in data('woodArt')}
    archive, views = data('woodArchive'), data('woodViews')
    assert len(art) == 30 and len(archive) == 27
    assert set(art) == set(points) - {'cl010028326'}
    assert set(archive) == set(records) - set(art)
    assert {w['id'] for w in art.values()} == set(range(1804, 1834))
    assert set(views) <= set(records) and sum(map(len, views.values())) == 91
    for key in ('19106487', '19106488', '19106482'):
        check_photo('rooms/wood' + key + '-full', references[key])
    for a, title in notes.items():
        item = art.get(a) or archive[a]
        assert title['馆藏号'] == records[a]['馆藏号'].split(' | ')[0]
        assert title['馆方档案'] == records[a]['馆藏档案']
        assert all(title.values()) and not any(k in str(title) for k in ('±', '待核', '误差', '预留', '取点'))
        assert item['title'] == [title['中文名'], title['英文名']]
        assert item['description'] == [title['中文介绍'], title['英文介绍']]
        if a in art:
            assert item['inv'] == title['馆藏号']
            assert str(item['plate']) == points[a]['参照图编号']
            assert item['mark'] == [int(points[a][k]) for k in ('取点横', '取点纵', '左', '上', '右', '下')]
            assert item['eye'] == [float(panel[a][k]) for k in ('可见起点X米', '可见起点Z米')]
        photos = [r for r in ledger if r['ARK'] == a]
        assert len(photos) == len(views.get(a, [])) + 1 and photos[0]['馆方图序'] == '1'
        for i, row in enumerate(photos):
            view = views[a][i - 1] if i else item
            if i or a in art:
                assert [view['credit'], view['source']] == [row['署名'], row['来源']]
                assert view['pixels'] == [int(row[k]) for k in ('宽像素', '高像素')]
            if i:
                path = 'views/' + view['file']
            elif a in art:
                path = 'art/' + str(item['id'])
                check_photo(path + 's', row)
            else:
                path = 'objects/' + a
            check_photo(path, row)



if __name__ == '__main__':
    check(Path(sys.argv[1]) if len(sys.argv) > 1 else None)


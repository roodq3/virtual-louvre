"""Match the Luynes and Riahi exhibits, the photographic evidence and offline media."""
import csv
import json
from hashlib import sha256
from pathlib import Path
from component_path import component_path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent


def rows(path):
    with (HERE / path).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def data(name):
    return json.loads((component_path((name + '.json'))).read_bytes())


def check():
    tea, luynes = data('teaArt'), data('luynesArt')
    works = {w['ark']: w for w in tea + luynes}
    assert len(works) == 28 and len(tea) == 26
    registered = {row['档案'].split('/')[-1]: row for row in rows('../reports/Louvre-art.csv')}
    texts = {r['ARK']: r for n in (620, 621) for r in rows(str(n) + '-readings.csv')}
    plates = rows('621-plates.csv') + rows('620-tea-plates.csv')
    views = data('luynesViews')
    items = {(r['ARK'], int(r['馆方图序'])): r for r in plates}
    assert len(items) == len(plates) == 34
    used = set()
    for key, w in works.items():
        assert registered[key]['编号'] == str(w['id'])
        assert registered[key]['关联厅'] == w['n']
        assert w['inv'] == texts[key]['馆藏号']
        assert w['title'] == [texts[key][k + '名称'] for k in ('中文', '英文')]
        assert w['description'] == [texts[key][k + '导读'] for k in ('中文', '英文')]
        for i, v in enumerate([w, *views.get(key, [])], 1):
            src = items[key, i]
            path = 'art/' + str(w['id']) if i == 1 else 'views/' + v['file']
            assert src['离线路径'] == path + '.jpg'
            assert v['pixels'] == [int(src['宽像素']), int(src['高像素'])]
            assert v['source'] == src['来源'] and v['credit'] == src['署名']
            assert sha256((ROOT / 'public' / src['离线路径']).read_bytes()).hexdigest() == src['SHA-256']
            used.add((key, i))
    assert used == set(items)
    positions = rows('620-1A.csv')
    distinct = {p['ARK候选']: p for p in positions if p['判定'] == '单一候选'}
    assert set(distinct) == {w['ark'] for w in tea}
    for w in tea:
        row = distinct[w['ark']]
        assert int(row['编号']) == w['order']
        for k, field in [('pins', '现场图159447503像素'), ('older', '厅照291807像素')]:
            assert w[k] == [[int(n) for n in pair.split(',')] for pair in row[field].split()]
    for ref in rows('621-references.csv'):
        if ref['记录或照片'] == '现场图':
            name = 'rooms/luynes' + ref['编号'] + '.jpg'
        else:
            item = items[ref['记录或照片'], int(ref['图序'])]
            assert item['SHA-256'] == ref['SHA-256']
            continue
        assert sha256((ROOT / 'public' / name).read_bytes()).hexdigest() == ref['SHA-256']
    for ref in rows('620-1A-photos.csv'):
        name = 'rooms/' + ('tea' if ref['照片'] == '159447503' else '') + ref['照片'] + '.jpg'
        assert sha256((ROOT / 'public' / name).read_bytes()).hexdigest() == ref['SHA-256']
    print('28 works, 34 object photographs and both sets of installation views checked')


if __name__ == '__main__':
    check()

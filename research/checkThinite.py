"""Check Room 634 of the 3D tour against the independently audited notices.
Run from the source tree after restoring its media and building the registers.
"""
import csv
import hashlib
import json
from collections import Counter, defaultdict
from pathlib import Path

from PIL import Image
from component_path import component_path

ROOT = Path(__file__).resolve().parents[1]


def rows(path):
    with (ROOT / path).open(encoding='utf-8-sig', newline='') as file:
        return list(csv.DictReader(file))


def table(name):
    return rows(f'research/634-{name}.csv')


def src(name):
    return json.loads((component_path(f'thinite{name}.json')).read_bytes())


def by_ark(items):
    index = {r['ARK']: r for r in items}
    assert len(index) == len(items)
    return index


def verify():
    dated = by_ark(table('audit'))
    text = by_ark(table('readings') + table('study-readings'))
    register = by_ark(rows('reports/Louvre-634.csv'))
    photos = table('images')
    lookup = {(r['ARK'], r['复核图序']): r for r in photos if r['复核图序']}
    covers = table('covers')
    assert len(photos) == 1337 and len(lookup) == 1313 and len(covers) == 753
    assert dated.keys() == text.keys() == register.keys() and len(text) == 691
    current = Counter(r['复核位置'].split(', ')[-1] for r in dated.values())
    assert current == {'Vitrine ge 1': 352, 'Vitrine ge 2': 293, 'non exposé': 4,
                       'Vitrine 2': 15, 'Vitrine 3': 23, 'Vitrine 5': 1,
                       'Galerie d\'étude': 2, 'Hors vitrine': 1}
    primary = {r['ark']: r for r in src('Art')}
    assert {a: r['id'] for a, r in primary.items()} == {'cl010012035': 2684, 'cl010017400': 2685}
    notes, views, update = src('Notes'), src('Views'), src('Updates')
    assert len(notes) == 689 and primary.keys().isdisjoint(notes)
    assert primary.keys() | notes.keys() == text.keys()
    local = defaultdict(list)
    for row in covers:
        ark, seq = row['ARK'], row['馆方图序']
        assert ark == row['图版所属档案'] and row['馆藏号'] == text[ark]['馆藏号']
        ref = lookup[ark, seq]
        assert ref['图片网址'] == row['来源'] and ref['复核署名'] == row['署名']
        path = ROOT / 'public' / row['离线路径']
        assert hashlib.sha256(path.read_bytes()).hexdigest() == row['SHA-256']
        size = [int(row['宽像素']), int(row['高像素'])]
        with Image.open(path) as image:
            assert image.format == 'JPEG' and list(image.size) == size
            image.verify()
        if seq != '1':
            meta = views[ark][int(seq)-2]
            assert row['离线路径'] == f"views/{meta['file']}.jpg"
        elif ark in primary:
            meta = primary[ark]
            assert row['离线路径'] == f"art/{meta['id']}.jpg"
            assert path.read_bytes() == path.with_name(f"{meta['id']}s.jpg").read_bytes()
        else:
            assert row['离线路径'] == f'objects/{ark}.jpg'
            meta = None
        if meta:
            assert (meta['source'], meta['credit'], meta['pixels']) == (row['来源'], row['署名'], size)
        assert int(seq) == len(local[ark])+1
        local[ark].append(row)
    assert set(local) == set(dated) and sum(map(len, views.values())) == 62
    changed = {}
    for ark, r in dated.items():
        bio = text[ark]
        rec = register[ark]
        item = primary.get(ark) or notes[ark]
        assert r['馆方档案'] == bio['馆方档案']
        assert rec['馆藏编号'].split(' / ')[0] == r['馆藏号'], (ark, rec['馆藏编号'], r['馆藏号'])
        if r['复核位置'] != r['2025年6月位置'] or r['馆藏号'] != bio['馆藏号']:
            changed[ark] = dict(date=r['修订日'], inv=bio['馆藏号'], location=r['复核位置'])
        for i, lang in enumerate(['中文', '英文']):
            assert item['title'][i] == bio[lang+'名称'] == rec[lang+'名称'], ark
            assert item['description'][i] == bio[lang+'导读'] == rec[lang+'导读或题材背景'], ark
        assert [im['来源'] for im in local[ark]] == rec['本地图像来源'].split(' | '), ark
        assert [im['署名'] for im in local[ark]] == rec['图片署名'].split(' | '), ark
        assert rec['2025 年 6 月陈列'] == r['2025年6月位置'], ark
        assert rec['馆方较新记录'] == r['复核位置'], ark
        assert rec['馆方修订日期'] == r['修订日'], ark
    assert update['changed'] == changed and len(changed) == 19
    more = [(a, r['url'], r['credit']) for a, items in update['more'].items() for r in items]
    available = {(r['ARK'], r['来源']) for r in covers}
    expected = {(a, r['图片网址'], r['复核署名']) for (a, _), r in lookup.items()
                if not r['旧图序'] and (a, r['图片网址']) not in available}
    assert len(more) == 55 and set(more) == expected
    plate = ROOT / 'public/rooms/thiniteCD201291.jpg'
    assert hashlib.sha256(plate.read_bytes()).hexdigest() == table('photos')[0]['SHA-256']
    assert {r['ARK'] for r in table('sightings') if r['范围'] == '单件'} == primary.keys()
    print('634 verified, 691 bilingual records, 753 local plates, 55 further views, 19 updated records')


if __name__ == '__main__':
    verify()

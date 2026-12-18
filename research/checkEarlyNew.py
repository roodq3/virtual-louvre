"""Check Room 637 of the 3D tour against the independently audited notices.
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
    return rows(f'research/637-{name}.csv')


def src(name):
    return json.loads((component_path(f'earlyNewKingdom{name}.json')).read_bytes())


def by_ark(items):
    index = {r['ARK']: r for r in items}
    assert len(index) == len(items)
    return index


def verify():
    dated = by_ark(table('audit'))
    text = by_ark(table('readings') + table('additional-readings'))
    register = by_ark(rows('reports/Louvre-637.csv'))
    photos = table('images')
    lookup = {(r['ARK'], r['复核图序']): r for r in photos if r['复核图序']}
    covers = table('covers')
    assert len(photos) == 1282 and len(lookup) == 1239 and len(covers) == 533
    assert dated.keys() == text.keys() == register.keys() and len(text) == 330
    current = Counter(r['复核位置'].split(', ')[-1] for r in dated.values() if 'Salle 637' in r['复核位置'])
    assert sum(current.values()) == 327
    assert [current['Vitrine ge '+str(i)] for i in [1, 2, 3]] == [103, 20, 112]
    assert current['Vitrine 1'] == 1 and current['Vitrine 2'] == 9 and current['Hors vitrine'] == 2
    pins = [r['ARK'] for r in table('sightings')]
    primary = {r['ark']: r for r in src('Art')}
    assert [primary[a]['id'] for a in pins] == list(range(2705, 2724))
    notes, views, update = src('Notes'), src('Views'), src('Updates')
    assert len(notes) == 311 and primary.keys().isdisjoint(notes)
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
    assert set(local) == set(dated)
    assert sum(map(len, views.values())) == 203
    assert sum(len(local[a]) for a in pins) == 171
    assert len(views['cl010020500']) == 17
    changed = {}
    for ark, r in dated.items():
        bio = text[ark]
        rec = register[ark]
        item = primary.get(ark) or notes[ark]
        assert r['馆方档案'] == bio['馆方档案']
        assert rec['馆藏编号'].split(' / ')[0] == r['馆藏号'], (ark, rec['馆藏编号'], r['馆藏号'])
        for i, lang in enumerate(['中文', '英文']):
            assert bio[lang+'名称'] == rec[lang+'名称'], ark
            assert bio[lang+'导读'] == rec[lang+'导读或题材背景'], ark
            assert item['title'][i] == bio[lang+'名称']
            assert item['description'][i] == bio[lang+'导读']
        assert rec['2025 年 6 月陈列'] == r['2025年6月位置'], ark
        if r['复核位置'] != r['2025年6月位置'] or r['馆藏号'] != bio['馆藏号']:
            changed[ark] = dict(date=r['修订日'], inv=bio['馆藏号'], location=r['复核位置'])
        sources = rec['本地图像来源'].split(' | ')
        credits = rec['图片署名'].split(' | ')
        assert [im['来源'] for im in local[ark]] == sources, ark
        assert [im['署名'] for im in local[ark]] == credits, ark
        assert rec['馆方较新记录'] == r['复核位置'], ark
        assert rec['馆方修订日期'] == r['修订日'], ark
    assert {item['inv'] for item in changed.values()} == {'E 4877','E 1069','E 13988','E 7166','N 1147 A'}
    assert Counter('637' if 'Salle 637' in item['location'] else item['location'] for item in changed.values()) == {
        '637': 2, 'non exposé': 2, 'Turin (Italie), Museo Egizio': 1,
    }
    assert changed == {k:{f:v[f] for f in ('date','location','inv')} for k,v in update['changed'].items()}
    available = {(r['ARK'], r['来源']) for r in covers}
    remote = {(ark, entry['url']): entry['credit'] for ark, views in update['more'].items() for entry in views}
    missing = {(a, r['图片网址']):r['复核署名'] for (a,_), r in lookup.items()
               if not r['旧图序'] and (a, r['图片网址']) not in available}
    assert len(remote) == 56 and remote == missing
    plate = ROOT / 'public/rooms/earlyNewKingdomCD201316.jpg'
    assert hashlib.sha256(plate.read_bytes()).hexdigest() == table('photos')[0]['SHA-256']
    assert {r['ARK'] for r in table('sightings') if r['范围'] == '单件'} == primary.keys()
    print('637 verified, 330 bilingual records, 533 credited local plates, 19 placements, 3 moves and 2 renumberings')


if __name__ == '__main__':
    verify()

"""Check Room 635 of the 3D tour against the independently audited notices.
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
    return rows(f'research/635-{name}.csv')


def src(name):
    return json.loads((component_path(f'oldKingdom{name}.json')).read_bytes())


def by_ark(items):
    index = {r['ARK']: r for r in items}
    assert len(index) == len(items)
    return index


def verify():
    dated = by_ark(table('audit'))
    text = by_ark(table('readings') + table('study-readings'))
    register = by_ark(rows('reports/Louvre-635.csv'))
    photos = table('images')
    lookup = {(r['ARK'], r['复核图序']): r for r in photos if r['复核图序']}
    covers = table('covers')
    assert len(photos) == 826 and len(lookup) == 774 and len(covers) == 287
    assert dated.keys() == text.keys() == register.keys() and len(text) == 250
    current = Counter(r['复核位置'].split(', ')[-1] for r in dated.values())
    assert current['Vitrine ge 1'] == 163 and current['Vitrine ge 2'] == 18
    assert current['Vitrine 8'] == 4 and current['Hors vitrine'] == 6
    assert current['独立档案未取得'] == 6
    pins = [r['ARK'] for r in table('sightings')]
    scribe = 'cl010006582'
    primary = {r['ark']: r for r in src('Art')}
    assert [primary[a]['id'] for a in pins if a != scribe] == list(range(2686, 2692))
    original = json.loads((ROOT / 'src/catalog/highlights.json').read_bytes())
    primary[scribe] = next(w for w in original if w['id'] == 117)
    assert primary[scribe]['ark'] == scribe and primary[scribe]['lic'] == 'CC0'
    with Image.open(ROOT / 'public/art/117.jpg') as image:
        assert list(image.size) == primary[scribe]['pixels'] == [3840, 4289]
    notes, views, update = src('Notes'), src('Views'), src('Updates')
    assert len(notes) == 243 and primary.keys().isdisjoint(notes)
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
        if seq != '1' or ark == scribe:
            meta = views[ark][int(seq)-(1 if ark == scribe else 2)]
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
    from ramesside import KINGDOM_PARTS
    assert update['parts'] == KINGDOM_PARTS and set(KINGDOM_PARTS.values()) <= set(local)
    assert set(local) == set(dated) - set(KINGDOM_PARTS)
    assert sum(map(len, views.values())) == 44 and len(views[scribe]) == 15
    assert sum(len(local[a]) for a in pins) == 50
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
            if ark != scribe:
                assert item['title'][i] == bio[lang+'名称']
                assert item['description'][i] == bio[lang+'导读']
        assert rec['2025 年 6 月陈列'] == r['2025年6月位置'], ark
        if ark in KINGDOM_PARTS:
            assert rec['离线图片数'] == '0' and rec['馆方修订日期'] == '未取得'
            continue
        if r['复核位置'] != r['2025年6月位置'] or r['馆藏号'] != bio['馆藏号']:
            changed[ark] = dict(date=r['修订日'], inv=bio['馆藏号'], location=r['复核位置'])
        sources = rec['本地图像来源'].split(' | ')
        credits = rec['图片署名'].split(' | ')
        if ark == scribe:
            assert sources.pop(0) == primary[scribe]['source']
            assert credits.pop(0) == primary[scribe]['credit']
        assert [im['来源'] for im in local[ark]] == sources, ark
        assert [im['署名'] for im in local[ark]] == credits, ark
        assert rec['馆方较新记录'] == r['复核位置'], ark
        assert rec['馆方修订日期'] == r['修订日'], ark
    assert len(changed) == 10 and changed.keys() == update['changed'].keys()
    for ark, current in changed.items():
        revised = update['changed'][ark]
        assert all(revised[k] == v for k, v in current.items())
        assert revised['inventory'][0] == current['inv']
    more = [(a, r['url'], r['credit']) for a, items in update['more'].items() for r in items]
    available = {(r['ARK'], r['来源']) for r in covers}
    expected = {(a, r['图片网址'], r['复核署名']) for (a, _), r in lookup.items()
                if not r['旧图序'] and (a, r['图片网址']) not in available}
    assert len(more) == 85 and set(more) == expected
    plate = ROOT / 'public/rooms/oldKingdomCD100846.jpg'
    assert hashlib.sha256(plate.read_bytes()).hexdigest() == table('photos')[0]['SHA-256']
    assert {r['ARK'] for r in table('sightings') if r['范围'] == '单件'} == primary.keys()
    print('635 verified, 250 bilingual records, 287 local plates, 85 further views, 10 updated records')


if __name__ == '__main__':
    verify()

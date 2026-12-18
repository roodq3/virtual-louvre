"""Check the links, credits and bytes used in the Myrina gallery."""
from collections import Counter
import csv
from hashlib import sha256
import json
from ramesside import RENUMBERED
from pathlib import Path
from component_path import component_path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent


def table(name):
    with (HERE / f'646-{name}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def load(name):
    return json.loads((component_path(f'{name}.json')).read_bytes())


def check():
    works = {w['ark']: w for w in load('myrinaArt')}
    notes = load('myrinaNotes')
    views = load('myrinaViews')
    covers = load('roomImages')
    lookups = {r['ARK']: r for r in table('audit')}
    assert len(works) == 21 and len(notes) == 261
    assert works.keys().isdisjoint(notes) and works.keys() | notes.keys() == lookups.keys()
    assert all(len(d['description']) == len(d['title']) == 2 and all(d['description'])
               for d in [*notes.values(), *works.values()])
    readings = json.loads((HERE / '646-readings.json').read_bytes())
    for a, item in readings.items():
        assert all((works.get(a) or notes.get(a))[k] == item[k] for k in ('title','description'))
    updated = load('updatedCovers')
    changed = {a for a, r in lookups.items() if r['复核位置'] != r['2025年6月位置']}
    assert len(changed) == 15 and changed & works.keys() == {'cl010283402'}
    assert [r['id'] for r in sorted(works.values(), key=lambda w: w['id'])] == list(range(1978,1999))
    assert sum(r['复核位置'] == 'non exposé' for r in lookups.values()) == 6
    expected = {}
    for row in table('images'):
        if row['复核图序']:
            key = row['ARK'], row['复核图序']
            assert key not in expected
            expected[key] = row['图片网址'], row['复核署名']
    files = {}
    missing = {a for a,r in lookups.items() if r['复核位置'] == '独立档案未取得'}
    assert len(missing)==6 and missing.isdisjoint(covers) and missing.issubset(notes)
    for ark in notes.keys()-missing:
        source = expected[ark, '1']
        if ark in updated:
            link, credit, *_ = updated[ark]
            original = source[0]
            assert link.rsplit('/',3)[0] in {'https://collections.louvre.fr/media/cache/medium',
                                              'https://collections.louvre.fr/media/cache/small'}
            assert link.rsplit('/',3)[1:] == original.rsplit('/',3)[1:] and credit == source[1]
            source = link, credit
            expected[ark, '1'] = source
        files[f'objects/{ark}.jpg'] = ark, covers[ark][:2], source
    for ark, w in works.items():
        files[f"art/{w['id']}.jpg"] = ark, w['pixels'], (w['source'], w['credit'])
    for ark, group in views.items():
        for v in group:
            files[f"views/{v['file']}.jpg"] = ark, v['pixels'], (v['source'], v['credit'])
    counts = Counter()
    for row in table('plates'):
        path = row['离线路径']
        ark = row['ARK']
        previous = lookups[ark]['馆藏号']
        if ark in RENUMBERED:
            assert RENUMBERED[ark][0] == previous
            assert RENUMBERED[ark][1] == row['馆藏号']
        else:
            assert row['馆藏号'] == previous
        assert sha256((ROOT/'public'/path).read_bytes()).hexdigest() == row['SHA-256']
        size = [int(row['宽像素']), int(row['高像素'])]
        source = expected.pop((ark, row['馆方图序']))
        assert source == (row['来源'], row['署名'])
        assert files.pop(path) == (ark, size, source)
        counts['installed' if ark in works else 'archive'] += 1
        counts['large'] += max(size) >= 1500
    assert not files and len(expected) == 368
    assert counts == {'installed': 56, 'archive': 255, 'large': 46}
    assert len(ROOM_VIEWS) == 10
    for photo, digest in ROOM_VIEWS.items():
        assert sha256((ROOT / 'public' / 'rooms' / f'{photo}.jpg').read_bytes()).hexdigest() == digest
    print('646. 282 gallery records, 21 interactive works, 311 local plates and 10 gallery photographs checked.')


ROOM_VIEWS = {
    'myrina646': 'bb14cc55e98549ed247f5a89d78f82e30d5853f308ac100ba46f06f15c32050a',
    'terracotta646': '30549f44339ec2d58dabe7cce541878ddd78b68dec70041214675da03ac1ff0d',
    'music646': 'd90a5cd38a94bba0d5a52ecfc2d66c8e2379a455e8065d4734625c89368192d2',
    'west646': '776d8ac8cb3d03a79d43473c584d3b7ae2400974bc20f76cbd16e7fcfe0bfa1e',
    'cybele646': 'e48820aa5845e09947badff271d44fc90070cba60361ae728d0a9dde3c633946',
    'vases646': '36e7763dd948454bfee1e0f30e5a406f7c95eebdb1049c1d5d2b1c36d6d47bf5',
    'herculanum646': '017ee39e0910647c98f12f0c041148579c301e774ee7017d4b13831282bda1d4',
    'pompeii646': '6a061e98a7df45c171bdd837cff3e63d4ea4da4021e8b5442e828a60a3caeffd',
    'retina646': 'c77dffba688fb2a15001f5e53034006c919622d4a2fce519b62445f800683963',
    'stabiae646': '330f96aef6d865532699e45ed2f9f34f9dcf0b6ade68ef30179a251fb4275a21',
}


if __name__ == '__main__':
    check()

"""Check the links, credits and bytes used in the Meynier gallery."""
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
    with (HERE / f'647-{name}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def load(name):
    return json.loads((component_path(f'{name}.json')).read_bytes())


def check():
    works = {w['ark']: w for w in load('meynierArt')}
    notes = load('meynierNotes')
    views = load('meynierViews')
    covers = load('roomImages')
    lookups = {r['ARK']: r for r in table('audit')}
    assert len(works) == 8 and len(notes) == 420
    assert works.keys().isdisjoint(notes) and works.keys() | notes.keys() == lookups.keys()
    assert all(len(d['description']) == len(d['title']) == 2 and all(d['description'])
               for d in [*notes.values(), *works.values()])
    readings = json.loads((HERE / '647-readings.json').read_bytes())
    for a, item in readings.items():
        assert all((works.get(a) or notes.get(a))[k] == item[k] for k in ('title','description'))
    updated = load('updatedCovers')
    changed = {a for a, r in lookups.items() if r['复核位置'] != r['2025年6月位置']}
    assert len(changed) == 9 and changed & works.keys() == {'cl010266714'}
    assert [r['id'] for r in sorted(works.values(), key=lambda w: w['id'])] == list(range(1999,2007))
    assert sum(r['复核位置'] == 'non exposé' for r in lookups.values()) == 6
    expected = {}
    for row in table('images'):
        if row['复核图序']:
            key = row['ARK'], row['复核图序']
            assert key not in expected
            expected[key] = row['图片网址'], row['复核署名']
    files = {}
    for ark in notes:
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
    assert not files and len(expected) == 440
    assert counts == {'installed': 25, 'archive': 420, 'large': 18}
    assert len(ROOM_VIEWS) == 4
    for photo, digest in ROOM_VIEWS.items():
        assert sha256((ROOT / 'public' / 'rooms' / f'{photo}.jpg').read_bytes()).hexdigest() == digest
    print('647. 428 gallery records, 8 interactive works, 445 local plates and 4 gallery photographs checked.')


ROOM_VIEWS = {
    'meynier647': 'ed3298f5f135d4a0e0d10b83f0532d73774cd1e1a3a38ecc76d878ea6eae44eb',
    'east647': '856c61753a5b1025fe3a359d29b5bea06c6edd3647d8c9c5af67da8122c7bcec',
    'vault647': '4ba492497cf4c852db291bf0fa01fe792c8f2bcc7fd269d380d3ad8aec69e5ee',
    'arch647': '9a95fe97b5f85cb67d676c5bc96f362a7f9de6342896855afd485a4c60940e48',
}


if __name__ == '__main__':
    check()

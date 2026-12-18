"""Check the links, credits and bytes used in the Heim gallery."""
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
    with (HERE / f'648-{name}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def load(name):
    return json.loads((component_path(f'{name}.json')).read_bytes())


def check():
    works = {w['ark']: w for w in load('heimArt')}
    notes = load('heimNotes')
    views = load('heimViews')
    covers = load('roomImages')
    lookups = {r['ARK']: r for r in table('audit')}
    assert len(works) == 7 and len(notes) == 403
    assert works.keys().isdisjoint(notes) and works.keys() | notes.keys() == lookups.keys()
    assert all(len(d['description']) == len(d['title']) == 2 and all(d['description'])
               for d in [*notes.values(), *works.values()])
    readings = json.loads((HERE / '648-readings.json').read_bytes())
    for a, item in readings.items():
        assert all((works.get(a) or notes.get(a))[k] == item[k] for k in ('title','description'))
    updated = load('updatedCovers')
    changed = {a for a, r in lookups.items() if r['复核位置'] != r['2025年6月位置']}
    assert len(changed) == 16 and changed.isdisjoint(works)
    assert [r['id'] for r in sorted(works.values(), key=lambda w: w['id'])] == list(range(2007,2014))
    assert sum(r['复核位置'] == 'non exposé' for r in lookups.values()) == 8
    expected = {}
    for row in table('images'):
        # Two records lost their image assets after the 2025 export.
        if row['ARK'] in ('cl010258978', 'cl010264056'):
            assert not row['复核图序'] and row['旧图序'] and row['原署名']
            expected[row['ARK'], row['旧图序']] = row['图片网址'], row['原署名']
        elif row['复核图序']:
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
    assert not files and len(expected) == 564
    assert counts == {'installed': 31, 'archive': 403, 'large': 9}
    assert len(ROOM_VIEWS) == 7
    for photo, digest in ROOM_VIEWS.items():
        assert sha256((ROOT / 'public' / 'rooms' / f'{photo}.jpg').read_bytes()).hexdigest() == digest
    print('648. 410 gallery records, 7 interactive works, 434 local plates and 7 gallery photographs checked.')


ROOM_VIEWS = {
    'heim648': '571e3c5be0ba4273c5348f8330a5628c5b09ff51c373be9d62c30fa7dd2ebc13',
    'workshops648': '7769b99a3964b646700bb00d731fc7d646831b31eabc9580aa2fa1943cd36c84',
    'panel648': '9dd854d9ff5ad5fe1ba0634f0635076c4cb3635d3776524757451cbe80326a33',
    'putto648': '5b4911c5bd9b356765a9f24b0943831dff7199d56f2e84f93ba1d4cebaf5ff05',
    'plough648': '1c14cf2fd3b038465b4367e8751ea54c50b92ad44df927a1e5a3248da3e5b1be',
    'jupiter648': 'a221cf190721d02d89f260e9b2cf20a103f66b16c67ca78c1380cf76e844b479',
    'vesuvius648': '03435ac869ea95a3c21d5862275d789b9af8d5c2d051ea323476d76ef7d644f2',
}


if __name__ == '__main__':
    check()

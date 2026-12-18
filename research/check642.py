"""Check the links, credits and bytes used in the Ramesside gallery."""
from collections import Counter
import csv
from hashlib import sha256
import json
from pathlib import Path
from component_path import component_path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent


def table(name):
    with (HERE / f'642-{name}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def load(name):
    return json.loads((component_path(f'{name}.json')).read_bytes())


def check():
    works = {w['ark']: w for w in load('vernetArt')}
    notes = load('vernetNotes')
    views = load('vernetViews')
    covers = load('roomImages')
    lookups = {r['ARK']: r for r in table('audit')}
    assert len(works) == 27 and len(notes) == 124
    assert works.keys().isdisjoint(notes) and works.keys() | notes.keys() == lookups.keys()
    amulet = 'cl010009353'
    assert lookups[amulet]['复核位置'] == 'non exposé' and amulet in notes
    assert all(lookups[ark]['复核位置'] == lookups[ark]['2025年6月位置'] for ark in works)
    assert sum(r['复核位置'] == 'non exposé' for r in lookups.values()) == 17
    expected = {}
    for row in table('images'):
        if row['复核图序']:
            key = row['ARK'], row['复核图序']
            assert key not in expected
            expected[key] = row['图片网址'], row['复核署名']
    files = {}
    for ark in notes:
        files[f'objects/{ark}.jpg'] = ark, covers[ark][:2], expected[ark, '1']
    for ark, w in works.items():
        files[f"art/{w['id']}.jpg"] = ark, w['pixels'], (w['source'], w['credit'])
    for ark, group in views.items():
        for v in group:
            files[f"views/{v['file']}.jpg"] = ark, v['pixels'], (v['source'], v['credit'])
    counts = Counter()
    for row in table('plates'):
        path = row['离线路径']
        ark = row['ARK']
        assert row['馆藏号'] == lookups[ark]['馆藏号']
        assert sha256((ROOT/'public'/path).read_bytes()).hexdigest() == row['SHA-256']
        size = [int(row['宽像素']), int(row['高像素'])]
        source = expected.pop((ark, row['馆方图序']))
        assert source == (row['来源'], row['署名'])
        assert files.pop(path) == (ark, size, source)
        counts['installed' if ark in works else 'archive'] += 1
        counts['large'] += max(size) >= 1500
    assert not files and len(expected) == 548
    assert counts == {'installed': 103, 'archive': 124, 'large': 221}
    print('642. 151 gallery records, 27 exhibits and 227 local plates checked.')


if __name__ == '__main__':
    check()

"""Check the links, credits and bytes used in the Picot gallery."""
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
    with (HERE / f'644-{name}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def load(name):
    return json.loads((component_path(f'{name}.json')).read_bytes())


def check():
    works = {w['ark']: w for w in load('picotArt')}
    notes = load('picotNotes')
    views = load('picotViews')
    covers = load('roomImages')
    lookups = {r['ARK']: r for r in table('audit')}
    assert len(works) == 14 and len(notes) == 86
    assert works.keys().isdisjoint(notes) and works.keys() | notes.keys() == lookups.keys()
    assert all(len(d['description']) == len(d['title']) == 2 and all(d['description'])
               for d in [*notes.values(), *works.values()])
    observations = {row['ARK'] for row in table('shelves')}
    withheld = observations & notes.keys()
    assert withheld == {'cl010007172','cl010010705'}
    assert set(works) - observations == {'cl010061562','cl010065699'}
    readings = json.loads((HERE / '644-readings.json').read_bytes())
    for a, item in {**works, **notes}.items():
        assert all(item[k] == readings[a][k] for k in ('title','description'))
    changed = {a for a, r in lookups.items() if r['复核位置'] != r['2025年6月位置']}
    assert len(changed) == 9 and changed & works.keys() == {'cl010009284'}
    assert [r['id'] for r in sorted(works.values(), key=lambda w: w['id'])] == list(range(1960,1974))
    assert sum(r['复核位置'] == 'non exposé' for r in lookups.values()) == 7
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
    assert not files and len(expected) == 276
    assert counts == {'installed': 96, 'archive': 122, 'large': 213}
    assert len(ROOM_VIEWS) == 4
    for photo, digest in ROOM_VIEWS.items():
        assert sha256((ROOT / 'public' / 'rooms' / f'{photo}.jpg').read_bytes()).hexdigest() == digest
    print('644. 100 gallery records, 14 interactive works, 218 local plates and 4 gallery photographs checked.')


ROOM_VIEWS = {
    'disc644': 'cca192b636aa390c69798d6d9c3ab47afd0337b9f283f295d89568a14d83e08d',
    'east644': '6b0c845b2eeced3810034afee57abaa6cecac89cd0a9d0a77f21eb3b55cdd3ec',
    'mantel644': '76208df60e756d3d15fdff63aba1e070e3b056b881d9d9b65118d7adcd400efa',
    'picot644': '1f77b76ae767b59e8d390266635955fe4beb04e69a3de2beba863caf151bc5ae',
}


if __name__ == '__main__':
    check()

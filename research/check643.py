"""Check the links, credits and bytes used in the Joseph gallery."""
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
    with (HERE / f'643-{name}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def load(name):
    return json.loads((component_path(f'{name}.json')).read_bytes())


def check():
    works = {w['ark']: w for w in load('josephArt')}
    notes = load('josephNotes')
    views = load('josephViews')
    covers = load('roomImages')
    lookups = {r['ARK']: r for r in table('audit')}
    assert len(works) == 31 and len(notes) == 210
    assert works.keys().isdisjoint(notes) and works.keys() | notes.keys() == lookups.keys()
    assert all(len(d['description']) == len(d['title']) == 2 and all(d['description'])
               for d in [*notes.values(), *works.values()])
    withheld = {r['ARK'] for r in table('shelves') if '冲突' in r['核对状态']}
    assert len(withheld) == 4 and withheld <= notes.keys()
    assert {lookups[a]['馆藏号'] for a in withheld} == {'N 3787', 'N 495', 'N 3991', 'E 3915'}
    changed = {a for a, r in lookups.items() if r['复核位置'] != r['2025年6月位置']}
    assert len(changed) == 7 and changed <= notes.keys()
    assert [r['id'] for r in sorted(works.values(), key=lambda w: w['id'])] == list(range(1929, 1960))
    assert all(lookups[ark]['复核位置'] == lookups[ark]['2025年6月位置'] for ark in works)
    assert sum(r['复核位置'] == 'non exposé' for r in lookups.values()) == 3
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
    assert not files and len(expected) == 778
    assert counts == {'installed': 237, 'archive': 215, 'large': 443}
    assert len(ROOM_VIEWS) == 11
    for photo, digest in ROOM_VIEWS.items():
        assert sha256((ROOT / 'public' / 'rooms' / f'{photo}.jpg').read_bytes()).hexdigest() == digest
    print('643. 241 gallery records, 31 exhibits, 452 local plates and 11 gallery photographs checked.')


ROOM_VIEWS = {
    'arch643': 'a7a1d5bdde9217866f543e5ecb55f72d753a2c99465902c7660e30b147961d14',
    'chalices643': '61b42a8bbbdfe71d9d9f0df28996d76974b162c1b2a16f8878385ec8874744b5',
    'cove643': '7086f63c4f7a48e64cdef5d596cc6094ac321c7e6cd130cdb5d1f1a0daae0dc8',
    'family643': '4c6b76fb36f079725ee8d5b0a06e9af0bf7117c498739158e5e63bfbe7d85eb0',
    'gallery643': '7549c9c2836384a6737678afeb83442dc1bc23b2d22c66d85806d27b3a0ac045',
    'joseph643': 'd0523e87d97a176b0733c451608adf06b76612413ffc926753debb28abd0b58d',
    'kush643': '794b78df2ed2770c1cd14fd6f570e86ff5dd958a914be5c76990adb113eb9d30',
    'lintel643': '0c99b90d62a74db468aa0617339b4b394a5b5658d14152bb2e53f3b4b25db81a',
    'offering643': '1a1730860eef02511a64a71265d4ee5ae78aadea2d2668d58b6ed232be5d38f6',
    'vine643': '8aab43cd6fdc2fe6f140c99daa914e194579ae82e6e36b19f12cd404e329cef8',
    'wood643': 'd980c677a0ecd30a94b730733073d0fbc9f6c76f09d5a9424305a00049ff0419',
}


if __name__ == '__main__':
    check()

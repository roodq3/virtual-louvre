"""Match inventory marks from the 2016 image titles with the 2025 records.

An inventory match alone never establishes the position of a display case.
Run with no argument for an offline check, or pass the folder with the four
revised supplementary ARKs and the 645 notices to verify later locations.
"""
from collections import Counter
import csv
import gzip
import json
from pathlib import Path
import argparse

HERE = Path(__file__).resolve().parent
PUBLIC = HERE.parent / 'public'
# Each key is a Commons page ID. The title "S1241" is deliberately excluded.
# No unique link to a necklace could be verified for this string.
MARKS = {
    101242737: ['Bj 2169.22.1', 'Bj 2169.22.2', 'S 1249'],
    101242730: ['AA 98', 'MNE 684', 'Bj 587'],
    101242733: ['Bj 519'],
    101242729: ['Bj 586'],
    101242727: ['Bj 1015', 'Bj 516', 'Bj 2240.1', 'Bj 2240.2'],
    101242744: ['Bj 118.1', 'Bj 105', 'Bj 2238.1', 'Bj 2238.2'],
    101242728: ['Bj 98'],
    101242739: ['Bj 96', 'Bj 101', 'Bj 102', 'Bj 104'],
}
EXTRA = ['cl010256475', 'cl010256476', 'cl010256516', 'cl010256609']
FIELDS = ['照片', '照片题名中的编号', 'ARK', '题名', '2025年6月位置', '复核位置', '档案修订日', '馆方档案']
OUT = HERE/'645-octagon.csv'


def compare(cache=None, update=False):
    assert not update or cache
    with (HERE/'645-audit.csv').open(encoding='utf-8-sig', newline='') as f:
        candidates = {r['ARK']: r for r in csv.DictReader(f) if 'Vitrine octogonale' in r['2025年6月位置']}
    assert len(candidates) == 209
    labels = {mark for group in MARKS.values() for mark in group}
    matches = {}
    shard = None
    for ark in sorted([*candidates, *EXTRA]):
        if shard != ark[:-3]:
            shard = ark[:-3]
            with gzip.open(PUBLIC/'catalog'/f'{shard}.json.gz') as f:
                docs = json.load(f)
        old = docs[ark]
        for item in old['objectNumber']:
            mark = item['value']
            if mark in labels:
                assert mark not in matches
                matches[mark] = (ark, old)
    assert labels == matches.keys()
    if not update:
        with OUT.open(encoding='utf-8-sig', newline='') as f:
            stored = list(csv.DictReader(f))
        saved = {r['ARK']: r for r in stored}
    rows = []
    for photo, marks in MARKS.items():
        for mark in marks:
            ark, old = matches[mark]
            if cache:
                latest = json.loads((cache/(ark+'.json')).read_bytes())
                assert latest['arkId'] == ark
                assert mark in {i['value'] for i in latest['objectNumber']}
                where, revision = latest['currentLocation'], latest['modified ']
            else:
                where, revision = saved[ark]['复核位置'], saved[ark]['档案修订日']
            if ark in candidates:
                assert candidates[ark]['复核位置'] == where
                assert candidates[ark]['修订日'] == revision
                assert candidates[ark]['2025年6月位置'] == old['currentLocation']
            else:
                assert ark in EXTRA and 'Salle 645' not in old['currentLocation']
            rows.append([f'https://commons.wikimedia.org/?curid={photo}', mark, ark, old['title'],
                         old['currentLocation'], where, revision, old['url']])
    assert len(rows) == len({r[2] for r in rows}) == 21
    assert Counter(r[5] for r in rows) == {'non exposé': 20, 'Louvre-Lens, Galerie du Temps': 1}
    if update:
        with OUT.open('w', encoding='utf-8-sig', newline='') as f:
            writer = csv.writer(f)
            writer.writerow(FIELDS)
            writer.writerows(rows)
    else:
        assert rows == [list(r.values()) for r in stored]
    print('645. Eight 2016 image titles. 17 marks in the historical octagon and four outside.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache', nargs='?', type=Path)
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    compare(args.cache, args.write)

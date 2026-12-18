"""Cross-check the six sphinxes and related statues against pre-existing ARKs.
Provide a directory of Louvre ARK.json notices to check the later records too.
"""
import csv
import gzip
import json
import sys
from collections import Counter
from pathlib import Path

here = Path(__file__).resolve().parent
cache = Path(sys.argv[1]) if len(sys.argv) > 1 else None
with (here/'327-niche.csv').open(encoding='utf-8-sig') as file:
    rows = list(csv.DictReader(file))
items = {}
for row in rows:
    items.setdefault(row['ARK'], []).append(row)
assert len(items) == 11
counts = Counter()
for ark, group in items.items():
    with gzip.open(here.parent/'public/catalog'/(ark[:-3]+'.json.gz')) as f:
        previous = json.load(f)[ark]
    current = json.loads((cache/(ark+'.json')).read_bytes()) if cache else None
    inv = previous['objectNumber'][0]['value']
    assert previous['url'] == group[0]['馆方记录']
    assert all(row['馆藏号'] == inv and row['署名'] for row in group)
    if inv.startswith('N 391 '):
        assert previous['currentLocation'] == 'Louvre-Lens'
        assert group[0]['地点'] == 'Louvre-Lens'
        assert 'Galerie du Temps 2024' in group[0]['参展记录']
    if current:
        assert current['currentLocation'] == group[0]['地点']
        assert current['modified '] == group[0]['馆方修订']
        assert len(group) == len(current['image'])
        for i, (row, view) in enumerate(zip(group,current['image']),1):
            assert row['图序'] == str(i) and row['出处'] == view['urlImage'] and row['署名'] == view['copyright']
    counts[inv[:5]] += 1
assert counts == {'N 391':6,'N 432':3,'N 392':2}
print('North niche study:',len(items),'sculptures,',len(rows),'image records')


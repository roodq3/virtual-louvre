"""Recheck the location and photograph links without any network access.

Run from the project root after npm run registers and generating 339-model.csv.
"""
from collections import Counter
import csv
import gzip
from hashlib import sha256
import json
from pathlib import Path

def read(p):
    with Path(p).open(encoding='utf-8-sig') as stream:
        return list(csv.DictReader(stream))

def keyed(rows):
    out = {v['ARK']: v for v in rows}
    assert len(rows) == len(out)
    return out

room = keyed(read('reports/Louvre-339.csv'))
records = keyed(read('research/339-audit.csv'))
model = keyed(read('research/339-model.csv'))
sightings = read('research/339-sightings.csv')
pins = {(row['ARK'], row['参照实景']): row for row in sightings}
assert len(pins) == len(sightings) == 4
assert room.keys() == records.keys() and len(room) == 72
assert set(model) == {a for a, _ in pins} and len(model) == 4
for ark, loc in model.items():
    observed = pins[ark,loc['照片']]
    assert all(loc[k] == observed[k] for k in ['横像素','纵像素'])
    assert abs(float(loc['实物高米']) * 100 - float(records[ark]['高度cm'])) < .001
    if loc['馆藏号'] == 'LL 93':
        assert float(loc['实物宽或直径米']) == .6

photos = json.loads(Path('src/rooms/lagide/lagideViews.json').read_bytes())
art = {v['ark']: v for v in json.loads(Path('src/rooms/lagide/lagideArt.json').read_bytes())}
assert art.keys() == model.keys()

# Physical measurements on the visitor label come exclusively from the inventory.
# The separate projection model needs a thickness even when none was published.
fields = {'height': 'Hauteur', 'width': 'Largeur', 'thickness': 'Epaisseur',
          'depth': 'Profondeur', 'diameter': 'Diamètre'}
for a, item in art.items():
    parts = item['measuredCm']
    labels = [f"{name} {part[key]:g} cm".replace('.', ',')
              for key, name in fields.items() for part in parts if key in part]
    assert sum(len(p) for p in parts) == len(labels)
    assert ' · '.join(labels) == records[a]['尺寸'], a

issued, snapshot = Counter(), Counter()
moved = set()
from functools import lru_cache

@lru_cache(maxsize=4)
def part(prefix):
    with gzip.open('public/catalog/' + prefix + '.json.gz') as stream:
        return json.load(stream)

for a,r in sorted(room.items()):
    urls = r['本地图像来源'].split(' | ')
    old = part(a[:-3])[a]
    snap = [v['urlImage'] for v in old['image']]
    if urls != snap:
        moved.add(a)
    # Keep the snapshot cover on the two rings and on MN 1583.
    # The additional 11 images have no slot in the compact 2025 index.
    assert set(snap) <= set(urls), a
    assert records[a]['馆方主图'] in urls
    if len(urls) == len(snap):
        assert urls[0] == records[a]['馆方主图']
    else:
        assert urls[0] == snap[0]
    credits = {im['urlImage']: im['copyright'] for im in old['image']}
    credits.update({im['source']:im['credit'] for im in photos.get(a,[]) if im['source'] not in credits})
    assert [credits[u].split() for u in urls] == [c.split() for c in r['图片署名'].split(' | ')], a
    assert urls[1:] == [im['source'] for im in photos.get(a, [])]
    assert len(urls) == int(records[a]['复核馆图数'] or records[a]['2025年馆图数'])
    assert len(urls) == len(set(urls)) == int(r['离线图片数'])
    if a in art:
        assert art[a]['source'] == urls[0]
    snapshot.update(snap)
    issued.update(urls)
assert moved == {'cl010278404','cl010278258','cl010255634','cl010255635','cl010258121'}
assert not snapshot - issued and sum(snapshot.values()) == 252 and sum(issued.values()) == 263
assert sum(int(room[a]['离线图片数']) for a in art) == 19
assert sha256(Path('public/rooms/pergamon339.jpg').read_bytes()).hexdigest() == '000cd5430cf39ef97bec9822e6e6e7bc53e57d89652f3f5cbcbf2777f5c3d6c9'
print('339 verified. 4 positions, 19 views of installed objects, 72 records and 263 credited photos.')

# Independently compare the files in the visitor build with the 2026
# photographs, including the additional views absent from the snapshot.
ledger = read('research/339-images.csv')
assert len(ledger) == 263 and len({v['资源路径'] for v in ledger}) == 263
assert sum(not v['旧档图序'] for v in ledger) == 11
for v in ledger:
    a, k = v['ARK'], int(v['导览图序'])-1
    source = room[a]['本地图像来源'].split(' | ')[k]
    credit = room[a]['图片署名'].split(' | ')[k]
    assert source == v['馆方原图'] and credit.split() == v['署名'].split()
    label = v['资源路径']
    if k:
        assert label == 'views/' + photos[a][k-1]['file'] + '.jpg'
    elif a in art:
        assert label == f"art/{art[a]['id']}.jpg"
    else:
        assert label == f'objects/{a}.jpg'
    assert sha256((Path('public')/label).read_bytes()).hexdigest() == v['SHA-256']
print('All 263 installed photographs match the source hashes.')

"""Recheck the location and photograph links without any network access.

Run from the project root after npm run registers and generating 340-model.csv.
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

room = keyed(read('reports/Louvre-340.csv'))
records = keyed(read('research/340-audit.csv'))
model = keyed(read('research/340-model.csv'))
sightings = read('research/340-sightings.csv')
pins = {(row['ARK'], row['参照实景']): row for row in sightings}
assert len(pins) == len(sightings) == 15
assert room.keys() == records.keys() and len(room) == 46
assert set(model) == {a for a, _ in pins} and len(model) == 10
for ark, loc in model.items():
    observed = pins[ark,loc['照片']]
    assert all(loc[k] == observed[k] for k in ['横像素','纵像素'])
    assert abs(float(loc['实物高米']) * 100 - float(records[ark]['高度cm'])) < .001
    if observed['尺度'] == '直径':
        assert float(loc['实物宽或直径米']) == float(observed['厘米']) / 100

photos = json.loads(Path('src/rooms/pergamon/pergamonViews.json').read_bytes())
art = {v['ark']: v for v in json.loads(Path('src/rooms/pergamon/pergamonArt.json').read_bytes())}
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
    # The older large-format plate for Myrina 366 has the same image ID.
    assert urls[0].split('/')[-1] == records[a]['馆方主图'].split('/')[-1]
    if a != 'cl010251026':
        assert urls[0] == records[a]['馆方主图']
    assert set(urls) == set(snap), a
    credits = dict(zip(snap, [v['copyright'].strip() for v in old['image']]))
    assert [credits[u].split() for u in urls] == [c.split() for c in r['图片署名'].split(' | ')], a
    assert urls[1:] == [im['source'] for im in photos.get(a, [])]
    assert len(urls) == int(records[a]['复核馆图数'] or records[a]['2025年馆图数'])
    assert len(urls) == len(set(urls)) == int(r['离线图片数'])
    if a in art:
        assert art[a]['source'] == urls[0]
    snapshot.update(snap)
    issued.update(urls)
assert moved == {'cl010276078','cl010276669','cl010276612','cl010277030'}
assert snapshot == issued and sum(issued.values()) == 144
assert sum(int(room[a]['离线图片数']) for a in art) == 39
assert sha256(Path('public/rooms/aigai340.jpg').read_bytes()).hexdigest() == '117787146c090f3893902928705afee602393a03310af60b361d3bd77923614b'
assert sha256(Path('public/rooms/pergamon339.jpg').read_bytes()).hexdigest() == '000cd5430cf39ef97bec9822e6e6e7bc53e57d89652f3f5cbcbf2777f5c3d6c9'
print('340 verified. 15 sightings, 10 positions, 39 views of installed objects, 46 records and 144 credited photos.')

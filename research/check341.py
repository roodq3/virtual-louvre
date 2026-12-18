"""Recheck the location and photograph links without any network access.

Run from the project root after npm run registers and generating 341-model.csv.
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

room = keyed(read('reports/Louvre-341.csv'))
records = keyed(read('research/341-audit.csv'))
model = keyed(read('research/341-model.csv'))
pins = keyed(read('research/341-sightings.csv') + read('research/341-back.csv'))
assert room.keys() == records.keys() and len(room) == 98
assert model.keys() == pins.keys() and len(model) == 18
assert 'cl010253942' in model and 'cl010292579' not in model
for ark, loc in model.items():
    observed = pins[ark]
    assert loc['照片'] == observed['参照实景']
    assert all(loc[k] == observed[k] for k in ['横像素','纵像素'])
    assert abs(float(loc['实物高米']) * 100 - float(observed['厘米高'])) < .001

photos = json.loads(Path('src/rooms/aigai/aigaiViews.json').read_bytes())
art = {v['ark']: v for v in json.loads(Path('src/rooms/aigai/aigaiArt.json').read_bytes())}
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
    assert urls[0] == snap[0] == records[a]['馆方主图']
    assert urls[1:] == [im['source'] for im in photos.get(a, [])]
    assert len(urls) == int(records[a]['复核馆图数'] or records[a]['2025年馆图数'])
    assert len(urls) == len(set(urls)) == int(r['离线图片数'])
    if a in art:
        assert art[a]['source'] == urls[0]
    # Moving the association also changes the holding directory in the URL.
    if a=='cl010258501':
        assert snap[1].endswith('/0000258501/0000824845_OG.JPG')
        snap[1]=snap[1].replace('/0000258501/', '/0000258502/')
    snapshot.update(snap)
    issued.update(urls)
assert moved == {'cl010258501','cl010258502','cl010264062'}
assert not snapshot - issued and sum((issued - snapshot).values()) == 4
assert sum(issued.values()) == 232
assert sum(int(room[a]['离线图片数']) for a in art) == 58
assert sha256(Path('public/rooms/aigai340.jpg').read_bytes()).hexdigest() == '117787146c090f3893902928705afee602393a03310af60b361d3bd77923614b'
print('341 verified. 18 positions, 58 views of installed objects, 98 records, 228 historical and 232 retained image links.')

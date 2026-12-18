"""Check accession, view number, image credit, bytes and local dimensions.
Run after restoring the media for the same edition. Does not use the network.
"""
import csv
import json
from collections import Counter
from hashlib import sha256
from pathlib import Path
from PIL import Image
from component_path import component_path

here = Path(__file__).resolve().parent
root = here.parent


def table(name):
    with (here / ('606-' + name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def data(name):
    return json.loads((component_path(('chagoury' + name + '.json'))).read_text())


audit = {r['ARK']: r['馆藏号'] for r in table('audit')}
images = {(r['ARK'], int(r['复核图序'])): r for r in table('images') if r['复核图序']}
works = {w['ark']: w for w in data('Art')}
notes, views = data('Notes'), data('Views')
assert not (works.keys() & notes.keys())
assert (works.keys() | notes.keys()) == audit.keys()
assert len(works) == 28 and len(audit) == 35 and len(images) == 166
expected = {}
for ark, entry in works.items():
    assert audit[ark] == entry['inv']
    expected[f"art/{entry['id']}.jpg"] = (ark, entry)
for ark in notes:
    expected['objects/' + ark + '.jpg'] = (ark, None)
for ark, more in views.items():
    for entry in more:
        expected['views/' + entry['file'] + '.jpg'] = (ark, entry)
assert len(expected) == 44
seen = set()
lengths = Counter()
for row in table('plates'):
    ark = row['ARK']
    key = ark, int(row['馆方图序'])
    source = images[key]
    assert key not in seen
    seen.add(key)
    assert audit[ark] == row['馆藏号']
    assert row['来源'].replace('/large/', '/original/') == source['图片网址'].replace('/large/', '/original/'), key
    assert row['署名'] == source['复核署名'], key
    name = row['离线路径']
    owner, meta = expected.pop(name)
    assert owner == ark
    size = [int(row[k]) for k in ('宽像素', '高像素')]
    if meta:
        assert (meta['source'], meta['credit'], meta['pixels']) == (row['来源'], row['署名'], size)
    path = root / 'public' / name
    assert sha256(path.read_bytes()).hexdigest() == row['SHA-256']
    with Image.open(path) as im:
        assert im.format == 'JPEG' and list(im.size) == size
        im.verify()
    lengths[max(size)] += 1
assert not expected and all((ark, 1) in seen for ark in audit)
print(len(seen), 'verified plates for', len(audit), 'accessions, long edges', dict(lengths))


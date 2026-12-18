"""Audit the offline Seven Fireplaces selection against two Louvre snapshots."""
from collections import Counter
import csv
from hashlib import sha256
import json
from pathlib import Path
from urllib.parse import urlsplit

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


def rows(kind):
    with (ROOT / f'research/660-{kind}.csv').open(newline='', encoding='utf-8-sig') as source:
        return list(csv.DictReader(source))


def load(path):
    return json.loads((ROOT / path).read_text(encoding='utf-8'))


def key(url):
    p = urlsplit(url)
    assert p.netloc == 'collections.louvre.fr' and p.scheme == 'https'
    return tuple(p.path.split('/')[-3:])


def check():
    audit = {row['ARK']: row for row in rows('audit')}
    images = rows('images')
    by_url = {(row['ARK'], key(row['图片网址'])): row for row in images}
    assert len(by_url) == len(images)
    art = {w['ark']: w for w in load('src/rooms/etruria/etruriaArt.json')}
    notes = load('src/rooms/etruria/etruriaNotes.json')
    extra = load('src/rooms/etruria/etruriaViews.json')
    readings = load('research/660-readings.json')
    assert len(art) == 12 and len(notes) == 223 and len(audit) == 235
    assert art.keys() | notes.keys() == audit.keys()
    assert art.keys() == readings.keys()
    for ark, w in art.items():
        assert audit[ark]['2025年6月位置'] == audit[ark]['复核位置']
        assert w['inv'] == audit[ark]['馆藏号']
        for field in ('title', 'description'):
            assert w[field] == readings[ark][field]
    changed = {a for a, x in audit.items() if x['2025年6月位置'] != x['复核位置']}
    assert len(changed) == 6 and changed <= notes.keys()
    paths = {f'art/{w["id"]}.jpg': a for a, w in art.items()}
    paths.update({f'objects/{a}.jpg': a for a in notes})
    paths.update({f'views/{v["file"]}.jpg': a for a, views in extra.items() for v in views})
    plates = rows('plates')
    assert len(paths) == len(plates) == 243
    large = 0
    for row in plates:
        ark = row['ARK']
        assert paths.pop(row['离线路径']) == ark
        assert audit[ark]['馆藏号'] == row['馆藏号']
        record = by_url[ark, key(row['来源'])]
        assert row['署名'] and row['署名'] in (record['复核署名'], record['原署名'])
        assert row['馆方图序'] in (record['旧图序'], record['复核图序'])
        path = ROOT / 'public' / row['离线路径']
        assert sha256(path.read_bytes()).hexdigest() == row['SHA-256']
        with Image.open(path) as im:
            assert im.size == (int(row['宽像素']), int(row['高像素']))
            large += max(im.size) >= 1500
            im.verify()
    assert large == 18
    counts = Counter(p['ARK'] for p in plates)
    print(len(counts), 'records,', len(plates), 'plates,', large, 'at least 1500 px,',
          len(changed), 'changed locations outside the 3D selection')


if __name__ == '__main__':
    check()

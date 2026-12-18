"""Audit the offline Salle des Séances selection against two Louvre snapshots."""
from collections import Counter
import csv
import re
from hashlib import sha256
import json
from pathlib import Path
from urllib.parse import urlsplit

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


def rows(kind):
    with (ROOT / f'research/663-{kind}.csv').open(newline='', encoding='utf-8-sig') as source:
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
    art = {w['ark']: w for w in load('src/rooms/seances/seancesArt.json')}
    notes = load('src/rooms/seances/seancesNotes.json')
    extra = load('src/rooms/seances/seancesViews.json')
    readings = load('research/663-readings.json')
    assert notes == load('research/663-catalogue.json')
    seen = {row['ARK'] for row in rows('sightings') if row['复核位置相同'] == '是'}
    assert set(art) == seen
    assert len(art) == 17 and len(notes) == 617 and len(audit) == 634
    assert not art.keys() & notes.keys()
    for ark, text in (readings | notes).items():
        if ark in readings:
            assert audit[ark]['2025年6月位置'] == audit[ark]['复核位置']
        assert set(text) == {'title', 'description'}
        for zh, en in text.values():
            assert re.search('[一-鿿]', zh) and re.search('[A-Za-z]', en)
            assert not re.search('核对|展位|误差|档案|待补|模型|推算|待定|[<>]', zh)
            assert not re.search(r'pending|misplaced|uncalibrated|BC–AD 1900|[<>]', en)
    assert '1859' in notes['cl010252685']['description'][0]
    assert '520 BC' in notes['cl010264128']['description'][1]
    assert art.keys() | notes.keys() == audit.keys()
    assert art.keys() == readings.keys()
    for ark, w in art.items():
        assert audit[ark]['2025年6月位置'] == audit[ark]['复核位置']
        assert w['inv'] == audit[ark]['馆藏号']
        for field in ('title', 'description'):
            assert w[field] == readings[ark][field]
    changed = {a for a, x in audit.items() if x['2025年6月位置'] != x['复核位置']}
    assert len(changed) == 28 and changed <= notes.keys()
    missing = {a for a, row in audit.items() if row['旧图数'] == row['复核图数'] == '0'}
    assert missing == {'cl010256065', 'cl010292283'} and missing <= notes.keys()
    paths = {f'art/{w["id"]}.jpg': a for a, w in art.items()}
    paths.update({f'objects/{a}.jpg': a for a in notes.keys() - missing})
    paths.update({f'views/{v["file"]}.jpg': a for a, views in extra.items() for v in views})
    plates = rows('plates')
    assert len(paths) == len(plates) == 654
    large = 0
    # The 2025 snapshot starts with a different number for three records.
    # Both numbers occur on each object's Louvre notice.
    alternates = {
        'cl010253027': ('CA 1626.bis', 'CA 1626'),
        'cl010268292': ('Cp 10232', 'Cp 10231'),
        'cl010268341': ('S 4155', 'S 1256'),
    }
    for row in plates:
        ark = row['ARK']
        assert paths.pop(row['离线路径']) == ark
        if ark in alternates:
            assert (audit[ark]['馆藏号'], row['馆藏号']) == alternates.pop(ark)
        else:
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
    assert not alternates and not paths and large == 35
    counts = Counter(p['ARK'] for p in plates)
    assert counts.keys() == audit.keys() - missing
    print(len(counts), 'records,', len(plates), 'plates,', large, 'at least 1500 px,',
          len(changed), 'changed locations outside the 3D selection')


if __name__ == '__main__':
    check()

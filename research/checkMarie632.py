"""Verify room 632's installation photographs, catalogue and four dial plates."""
import argparse
import base64
from collections import Counter
import csv
import hashlib
from io import BytesIO
import json
from pathlib import Path
import re

from photoStudy import write
from component_path import component_path

ROOT = Path(__file__).resolve().parent
COUNTS = {
    '46473135': (20, '壁炉全景'), '45943951': (15, '吊灯和右墙'),
    '57506895': (9, '玻璃罩'), '37213315': (10, '仪表近景'),
    '46805417': (4, '扶手椅'), '46805571': (3, '针线桌铭文'),
    '76112269': (7, '写字台'), '78945272': (2, '方背椅'), '129249579': (2, '角柜与灯'),
}
LABELS = [v[1] for v in COUNTS.values()]
CLOCK = 'cl010098662'
BAROMETER = 'cl010098663'
DIALS = {
    (CLOCK, '1'): 'OA 5493 首图 · 气压刻度',
    (BAROMETER, '1'): 'OA 5494 首图 · 上弦孔',
    (BAROMETER, '2'): '配对旧照 · 两件手写编号',
    (BAROMETER, '3'): '气压计旧照 · 长针与刻度',
}


def rows(name):
    with (ROOT / f'632-{name}.csv').open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def keyed(name, column='ARK'):
    records = rows(name)
    index = {r[column]: r for r in records}
    assert len(index) == len(records)
    return index


def jpeg(key, meta, load):
    assert re.fullmatch('[0-9a-f]{64}', meta['SHA-256'])
    if not load:
        return
    from PIL import Image
    raw = load(key, meta)
    assert hashlib.sha256(raw).hexdigest() == meta['SHA-256'], key
    with Image.open(BytesIO(raw)) as im:
        assert im.format == 'JPEG' and im.size == (int(meta['宽像素']), int(meta['高像素']))
        im.verify()
    meta['image'] = 'data:image/jpeg;base64,' + base64.b64encode(raw).decode()


def check(load=None):
    audit, seen, records = map(keyed, ('audit', 'seen', 'readings'))
    photos = keyed('photos', '照片编号')
    points = rows('sightings')
    assert list(photos) == list(COUNTS)
    assert Counter(p['照片编号'] for p in points) == {k: v[0] for k, v in COUNTS.items()}
    assert len(audit) == 33 and audit.keys() == seen.keys() == records.keys()
    photos_by_id = {(r['ARK'], r['复核图序']): r for r in rows('images') if r['复核图序']}
    assert len(photos_by_id) == 163
    for a, w in records.items():
        for field in ('2025年6月位置', '复核位置'):
            assert 'Salle 632' in audit[a][field]
        assert w['馆藏号'] == seen[a]['馆藏号'] == audit[a]['馆藏号']
        assert w['馆方档案'] == audit[a]['馆方档案']
        assert len(w['中文导读']) > 30 and len(w['英文导读']) > 80
        assert not re.search('估算|取点|待核|误差|偏差|快照|复核', w['中文导读'])
        p = photos_by_id[a, '1']
        assert seen[a]['馆方链接'] == p['图片网址'] and seen[a]['署名'] == p['复核署名']
        assert re.fullmatch('[0-9a-f]{64}', seen[a]['SHA-256'])
        w.update(位置='632 厅', 图版=p['图片网址'], 署名=p['复核署名'])
    # Never present the crossed 2024 thumbnails as identity evidence.
    for ark, order in [(CLOCK, '2'), (BAROMETER, '3')]:
        p = photos_by_id[BAROMETER, order]
        records[ark].update(图版=p['图片网址'], 署名=p['复核署名'])
    dials = rows('dials')
    assert [(d['ARK'], d['图序']) for d in dials] == list(DIALS)
    for d in dials:
        a, i = d['ARK'], d['图序']
        src = photos_by_id[a, i]
        assert src['图片网址'] == d['链接'] and src['复核署名'] == d['署名']
        if i == '1':
            assert d['SHA-256'] == seen[a]['SHA-256']
        d['标题'] = DIALS[a, i]
        jpeg(a + '-' + i, d, load)
    coords = set()
    matches = set()
    instruments = set()
    for p in points:
        k = p['照片编号']
        x, y = int(p['x']), int(p['y'])
        assert 0 < x < int(photos[k]['宽像素']) and 0 < y < int(photos[k]['高像素'])
        coords.add((k, x, y))
        ids = p['ARK'].split('|')
        assert len(ids) == len(set(ids))
        assert [audit[a]['馆藏号'] for a in ids] == p['馆藏号'].split('|')
        if p['ARK'] in {CLOCK, BAROMETER}:
            instruments.add((k, p['ARK']))
        matches.update(ids)
    assert len(coords) == 72
    assert instruments == {('37213315', BAROMETER), ('46473135', BAROMETER), ('45943951', CLOCK)}
    assert {audit[a]['馆藏号'] for a in audit.keys() - matches} == {'OA 6627', 'OA 9392'}
    for k, p in photos.items():
        jpeg(k, p, load)
    print(f'632: {len(records)} readings, 33 primary plates, 9 photos, 4 dial plates, '
          f'{len(points)} points and {len(matches)} candidates')
    return dict(records=records, views=list(photos.values()), points=points, dials=dials)


def verify(path):
    data = json.JSONDecoder().raw_decode(path.read_text(encoding='utf-8').split('const data=', 1)[1])[0]
    images = {p['照片编号']: p['image'] for p in data['views']}
    images.update({p['ARK'] + '-' + p['图序']: p['image'] for p in data['dials']})
    ref = check(lambda key, _: base64.b64decode(images[key].split(',', 1)[1], validate=True))
    for p, label in zip(ref['views'], LABELS, strict=True):
        p['标签'] = label
    assert ref == data


def export(dest, load):
    write(dest, check(load), '632', '玛丽·安托瓦内特', 'Marie-Antoinette', 'marieEvidence.html.in', LABELS)
    verify(dest)


def check_tour():
    """Match each negative to its original notice and to its actual viewing path."""
    from PIL import Image
    root = ROOT.parent
    def load(suffix):
        return json.loads((component_path(('marie632' + suffix + '.json'))).read_bytes())
    works = {w['ark']: w for w in load('Art')}
    notes, views = load('Notes'), load('Views')
    assert len(works) == 11 and len(notes) == 22 and not set(works).intersection(notes)
    texts = keyed('readings')
    covers = rows('covers')
    original = {(r['ARK'], r['复核图序']): r for r in rows('images') if r['复核图序']}
    assert len(original) == len(covers) == 163
    assert set(works) | set(notes) == set(texts)
    assert len({p['离线路径'] for p in covers}) == 163
    swapped = {CLOCK: BAROMETER, BAROMETER: CLOCK}
    for ark, obj in {**works, **notes}.items():
        reading = texts[ark]
        assert obj['title'] == [reading['中文名称'], reading['英文名称']]
        assert obj['description'] == [reading['中文导读'], reading['英文导读']]
        featured = ark in works
        name = f"art/{obj['id']}" if featured else 'objects/' + ark
        files = [name] + ['views/' + plate['file'] for plate in views.get(ark, [])]
        linked = [r for r in covers if r['ARK'] == ark]
        assert len(files) == len(linked)
        for i, (path, rec) in enumerate(zip(files, linked)):
            plate = rec['图版所属档案'], rec['馆方图序']
            assert plate == (swapped.get(ark, ark) if i == 0 else ark, str(i + 1))
            notice = original.pop(plate)
            assert (rec['来源'], rec['署名']) == (notice['图片网址'], notice['复核署名'])
            assert rec['离线路径'] == path + '.jpg'
            b = (root / 'public' / rec['离线路径']).read_bytes()
            assert hashlib.sha256(b).hexdigest() == rec['SHA-256']
            im = Image.open(BytesIO(b))
            size = [int(rec['宽像素']), int(rec['高像素'])]
            assert list(im.size) == size
            im.verify()
            if featured or i:
                item = obj if not i else views[ark][i - 1]
                assert [item['source'], item['credit'], item['pixels']] == [rec['来源'], rec['署名'], size]
            if featured and i == 0:
                assert (root / 'public' / (path + 's.jpg')).read_bytes() == b
    assert not original
    for photo in rows('photos'):
        path = root / 'public' / 'rooms' / ('marie632' + photo['照片编号'] + '.jpg')
        assert hashlib.sha256(path.read_bytes()).hexdigest() == photo['SHA-256']
    print('632: 33 matching bilingual texts, 163 verified plates, 11 textures and 9 room photos')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    source = ap.add_mutually_exclusive_group()
    source.add_argument('--verify', type=Path)
    source.add_argument('--photos', type=Path, help='Use ID.jpg or ARK-order.jpg')
    ap.add_argument('--output', type=Path)
    ap.add_argument('--tour', action='store_true', help='Check the installed local edition')
    args = ap.parse_args()
    if args.tour:
        check_tour()
    if args.output and not args.photos:
        ap.error('--output requires --photos')
    if args.verify:
        verify(args.verify)
    elif args.photos:
        def read(key, _):
            return (args.photos / (key + '.jpg')).read_bytes()
        if args.output:
            export(args.output, read)
        else:
            check(read)
    else:
        check()

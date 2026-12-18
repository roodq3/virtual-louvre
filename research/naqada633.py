"""Verify and build the offline Naqada comparison using unmodified JPEGs.

Source folder contains CD201287.jpg and one <ark>.jpg per item.
Only individually recognizable objects receive selectable photograph pins.
"""
import argparse
import base64
import csv
import hashlib
import io
import json
from collections import Counter
from pathlib import Path
import re
from statistics import median
from component_path import component_path

ROOT = Path(__file__).resolve().parent
TEMPLATE = ROOT / 'naqada633.html.in'


def rows(name):
    with (ROOT / f'633-{name}.csv').open(encoding='utf-8-sig', newline='') as src:
        return list(csv.DictReader(src))


def index(name):
    data = rows(name)
    by_id = {p['ARK']: p for p in data}
    assert len(data) == len(by_id)
    return by_id


def check(photo=None):
    records, plates, readings = index('audit'), index('seen'), index('readings')
    assert records.keys() == plates.keys() == readings.keys() and len(records) == 75
    validated = rows('images')
    assert len(validated) == 246
    assert sum(bool(p['复核图序']) for p in validated) == 240
    assert sum(bool(p['旧图序']) for p in validated) == 243
    assert sum(bool(p['旧图序'] and p['复核图序']) for p in validated) == 237
    first = {p['ARK']: p for p in validated if p['复核图序'] == '1'}
    assert first.keys() == records.keys()
    sight = index('sightings')
    assert Counter(p['核对情况'] for p in sight.values()) == {'单件': 12, '候选': 9}
    assert sight.keys() <= records.keys()
    room, = rows('photos')
    assert room['照片编号'] == 'CD201287'
    result = dict(room=dict(credit=room['作者或版权字段'], url=room['图像']), items=[])

    def jpeg(key, meta):
        assert re.fullmatch('[0-9a-f]{64}', meta['SHA-256'])
        if not photo:
            return ''
        from PIL import Image
        data = photo(key)
        assert hashlib.sha256(data).hexdigest() == meta['SHA-256'], key
        img = Image.open(io.BytesIO(data))
        assert img.format == 'JPEG'
        assert img.size == (int(meta['图版宽像素'] if '图版宽像素' in meta else meta['宽像素']),
                            int(meta['图版高像素'] if '图版高像素' in meta else meta['高像素']))
        img.verify()
        return 'data:image/jpeg;base64,' + base64.b64encode(data).decode('ascii')

    result['room']['image'] = jpeg('CD201287', room)
    for ark, row in records.items():
        plate, reading = plates[ark], readings[ark]
        assert row['馆藏号'] == reading['馆藏号'] == plate['馆藏号']
        assert row['2025年6月位置'] == row['复核位置']
        assert row['馆方档案'] == reading['馆方档案'] and reading['馆方档案'].endswith('/'+ark)
        assert (first[ark]['图片网址'], first[ark]['复核署名']) == (plate['馆方链接'], plate['署名'])
        match = re.search(r'Vitrine ([1-7])$', row['复核位置'])
        cabinet = int(match[1]) if match else 0
        item = dict(ark=ark, inv=row['馆藏号'], fr=row['题名'], case=cabinet,
                    title=[reading['中文名称'], reading['英文名称']],
                    note=[reading['中文导读'], reading['英文导读']],
                    size=[int(plate['图版宽像素']), int(plate['图版高像素'])],
                    credit=plate['署名'], url=row['馆方档案'], source=plate['馆方链接'],
                    image=jpeg(ark, plate))
        assert all(item['title']) and len(item['note'][0]) > 25 and len(item['note'][1]) > 65
        assert not re.search(r'复核|误差|坐标|偏差|模型|uncertainty|placement error', ' '.join(item['note']))
        if ark in sight:
            point = sight[ark]
            assert point['照片编号'] == room['照片编号']
            assert point['馆藏号'] == item['inv'] and int(point['展柜']) == cabinet
            l, t, r, b = [int(point[k]) for k in ('左', '上', '右', '下')]
            assert 0 < l < r < 2200 and 0 < t < b < 1428
            assert [float(point[k]) for k in ('x', 'y')] == [(l+r)/2, (t+b)/2]
            if point['核对情况'] == '单件':
                item['pin'] = [(l+r)/2, (t+b)/2]
        result['items'].append(item)
    assert Counter(w['case'] for w in result['items']) == {0:3, 1:1, 2:3, 3:18, 4:17, 5:12, 6:12, 7:9}
    print('633: 75 first photographs, 75 bilingual readings, 21 observations, 12 pins')
    return result


def tour():
    """Check both languages, image sequences, JPEGs and the independent 3D set."""
    from PIL import Image

    def load(name):
        return json.loads((component_path(('naqada' + name + '.json'))).read_bytes())

    def match(path, meta):
        data = (ROOT.parent / 'public' / path).read_bytes()
        assert hashlib.sha256(data).hexdigest() == meta['SHA-256'], path
        with Image.open(io.BytesIO(data)) as im:
            assert im.format == 'JPEG' and im.size == (int(meta['宽像素']), int(meta['高像素']))
            im.verify()

    works = {w['ark']: w for w in load('Art')}
    notes = load('Notes')
    views = load('Views')
    singles = {r['ARK'] for r in rows('sightings') if r['核对情况'] == '单件'}
    assert set(works) == set(index('display')) == singles
    assert len(works) == 12 and len(notes) == 63 and not set(works).intersection(notes)
    assert set(works).union(notes) == set(index('readings'))
    with (ROOT.parent / 'reports/Louvre-633.csv').open(encoding='utf-8-sig', newline='') as f:
        register = {r['ARK']: r for r in csv.DictReader(f)}
    assert set(register) == set(index('audit'))
    images = rows('images')
    sources = {(r['ARK'], r['复核图序'] or 'old'+r['旧图序']): r for r in images}
    covers = rows('covers')
    assert len(covers) == len(sources) == len(set(r['离线路径'] for r in covers)) == 246
    match('rooms/naqadaCD201287.jpg', rows('photos')[0])
    by_key = {}
    for p in covers:
        a, seq = p['ARK'], p['馆方图序']
        src = sources.pop((a, seq))
        assert src['图片网址'] == p['来源'] and p['图版所属档案'] == a
        assert p['署名'] == (src['复核署名'] if src['复核图序'] else src['原署名'])
        match(p['离线路径'], p)
        by_key[a, seq] = p
    assert not sources
    for a, r in register.items():
        plates = [p for p in covers if p['ARK'] == a]
        assert plates[0]['馆方图序'] == '1'
        assert 1+len(views.get(a, [])) == len(plates) == int(r['离线图片数'])
        assert [p['来源'] for p in plates] == r['本地图像来源'].split(' | ')
        assert [p['署名'] for p in plates] == r['图片署名'].split(' | ')
        w = works.get(a) or notes[a]
        assert w['title'] == [r['中文名称'], r['英文名称']]
        assert w['description'] == [r['中文导读或题材背景'], r['英文导读或题材背景']]
        if a in works:
            i = w['id']
            assert r['展位参数'] == '?art=' + str(i)
            assert plates[0]['离线路径'] == f'art/{i}.jpg'
            match(f'art/{i}s.jpg', plates[0])
        else:
            assert r['展位参数'] == '?room=633'
            assert plates[0]['离线路径'] == f'objects/{a}.jpg'
        for p, v in zip(plates[1:], views.get(a, [])):
            assert p['离线路径'] == 'views/' + v['file'] + '.jpg'
            assert [p['来源'], p['署名']] == [v['source'], v['credit']]
            assert (v['label'][0] == '历年图版') == p['馆方图序'].startswith('old')
    profiles = load('Profiles')
    assert {p['ark'] for p in profiles} == singles
    for p in profiles:
        cover = by_key[p['ark'], str(p['seq'])]
        assert p['size'] == [int(cover['宽像素']), int(cover['高像素'])]
        for curve in p['curves']:
            assert all(0 <= x <= p['size'][0] and 0 <= y <= p['size'][1] for x, y in curve)
    print('633 tour: 75 records, 246 credited images, 12 display sites,', len(profiles), 'object profiles')



def scale():
    """Local frontal pixels/metre. Do not transfer between planes."""
    obs = {r['馆藏号']: r for r in rows('sightings')}
    dims = {r['馆藏号']: r['尺寸'] for r in rows('audit')}
    def measure(n, axis):
        p = obs[n]
        lo, hi = ('上', '下') if axis == 'Hauteur' else ('左', '右')
        length = float(re.search(axis+r' ([\d,]+) cm', dims[n])[1].replace(',', '.')) / 100
        return (int(p[hi]) - int(p[lo])) / length
    ref = [measure('E 11052', 'Hauteur'), measure('E 11255', 'Hauteur'),
           measure('E 11254', 'Largeur'), measure('E 27457', 'Hauteur')]
    assert max(ref)/min(ref) < 1.04
    px = median(ref)
    print('Outer cases, px/m', [round(v, 1) for v in ref], 'median', round(px, 1))
    for inv, axis in [('E 32283','Longueur'), ('E 24731', 'Hauteur'), ('E 24724','Longueur')]:
        assert abs(measure(inv, axis)/px-1) < .08
    knife = measure('E 11517', 'Hauteur')
    assert knife < px
    focal = 17 * 2200 / 36
    print('Knife px/m', round(knife, 1), 'depth difference with 17mm-equivalent lens, m',
          [round(focal * (.255/p - 1/px), 2) for p in [45, 47, 49]])


def render(data):
    payload = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    return TEMPLATE.read_text(encoding='utf-8').replace('__PLATES__', payload).encode('utf-8')


def verify(path):
    html = path.read_bytes()
    payload = html.split(b'const data=', 1)[1].split(b'\n', 1)[0]
    data = json.loads(payload)
    photos = {w['ark']: w['image'] for w in data['items']}
    photos['CD201287'] = data['room']['image']
    original = check(lambda k: base64.b64decode(photos[k].split(',', 1)[1], validate=True))
    assert render(original) == html
    print('Room photograph and all 75 local JPEGs match the source hashes.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--photos', type=Path)
    parser.add_argument('--output', type=Path)
    parser.add_argument('--verify', type=Path)
    parser.add_argument('--tour', action='store_true')
    args = parser.parse_args()
    if args.tour:
        tour()
    scale()
    if args.verify:
        verify(args.verify)
    elif args.photos:
        bundle = check(lambda k: (args.photos / (k + '.jpg')).read_bytes())
        if args.output:
            with args.output.open('xb') as out:
                out.write(render(bundle))
            del bundle
            verify(args.output)
    else:
        if args.output:
            parser.error('Specify the JPEG folder with --photos')
        check()

"""Room 626. Validate the photo references and recompute local scales offline.

--write rewrites 626-wall.csv. Optional --photos DIR verifies copies of the
two large museum photographs (ES4897, ES3820) and five Commons JPEGs by id.
No catalogue location is changed by this script.
"""
from argparse import ArgumentParser
import csv
from hashlib import sha256
from io import StringIO
import json
from pathlib import Path

BASE = Path(__file__).resolve().parent


def rows(name):
    with (BASE / f'{name}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def verify(folder):
    photos = {p['照片编号']: p for p in rows('625-626-photos')}
    assert len(photos) == len(rows('625-626-photos')) == 7
    museum = {'291813': 'ES3820', '291812': 'ES4897'}
    for key, p in photos.items():
        assert len(bytes.fromhex(p['SHA-256'])) == 32
        assert p['厅号'] == ('625' if key == '291812' else '626')
        if key in museum:
            assert p['图像'].startswith('https://collections.louvre.fr/media/room_image/')
            assert p['日期字段'].startswith('EXIF')
        else:
            assert p['页面'].endswith('curid=' + key)
            assert p['许可标记'] in ('CC0', 'Public domain')
        if folder:
            path = folder / museum.get(key, key + '.jpg')
            assert sha256(path.read_bytes()).hexdigest() == p['SHA-256'], key
    readings = {a['馆藏号']: a['ARK'] for a in rows('626-readings')}
    images = {(p['ARK'], p['复核图序']): p for p in rows('626-images')}
    angles = rows('626-angles')
    assert len(angles) == 16
    assert {(p['馆藏号'], int(p['复核图序'])) for p in angles} == {
        ('OA ' + str(n), i) for n in (5313, 5314, 8172, 8173) for i in range(2, 6)}
    for p in angles:
        assert readings[p['馆藏号']] == p['ARK']
        im = images[p['ARK'], p['复核图序']]
        assert p['图片网址'] == im['图片网址'] and p['复核署名'] == im['复核署名']
        assert len(bytes.fromhex(p['SHA-256'])) == 32
    seen = rows('626-sightings')
    assert len(seen) == 30
    for p in seen:
        photo = photos[p['照片编号']]
        assert photo['日期'] == '2018-02-28'
        assert 0 <= int(p['横像素']) < int(photo['宽像素'])
        assert 0 <= int(p['纵像素']) < int(photo['高像素'])
        assert p['对照ARK'] == ' | '.join(readings[n] for n in p['对照号'].split(' | ') if n)
    left, = [p for p in seen if p['内容'] == '左角柜']
    assert left['照片编号'] == '67238521' and left['对照号'] == 'OA 5499 1'
    landmarks = {n['画面内容']: n['馆藏号'] for n in rows('626-landmarks')}
    for item, number in [('左烛台', 'OA 8173'), ('右烛台', 'OA 5314'),
                         ('三门柜', 'OA 5498'), ('座钟', 'OA 6525')]:
        pair = [p for p in seen if p['内容'] == item]
        assert {p['照片编号'] for p in pair} == {'67238521', '67238549'}
        assert all(p['对照号'] == landmarks[item] == number for p in pair)
    for name in ('左台座', '右台座', '左瓶', '右瓶', '左端角柜局部', '右端角柜局部'):
        assert len(landmarks[name].split(' | ')) == 2
    frame = next(a for a in rows('626-audit') if a['馆藏号'] == 'INV 4114')
    assert all(s in frame['尺寸'] for s in ['avec accessoire 1,645 m', 'avec accessoire 1,355 m'])
    level = json.loads((BASE.parent / 'src/core/levels.json').read_bytes())['1']
    outline, = [z['poly'][0] for z in level['zones'] if z['id'] == '291813']
    assert outline == [889.1,145.5,889.1,152.1,889.7,152.3,889.7,156.7,896.7,156.7,897.1,145.5]
    return tuple(round((b-a)*65, 1) for a, b in [
        (outline[6], outline[8]), (outline[0], outline[10]), (outline[1], outline[7])])


def wall():
    yield ['厅照', '画宽像素', '测项', '方向', '起点', '终点', '画框起点', '画框终点',
           '画框实长厘米', '推算厘米', '读点下限厘米', '读点上限厘米']
    for w, frame, door, floor in [
            (1482, (605, 870, 17, 340), (169, 449, 1029, 1301), 649),
            (950, (384, 560, 11, 226), (94, 280, 661, 848), 434)]:
        left, right, top, bottom = frame
        a, b, c, d = door
        for label, axis, start, end in [
            ('左门扇合宽', 'x', a, b), ('右门扇合宽', 'x', c, d),
            ('门扇之间', 'x', b, c), ('两门最外侧门扇边缘跨度', 'x', a, d),
            ('画框下沿离地', 'y', bottom, floor), ('画框上沿离地', 'y', top, floor)
        ]:
            i, j, cm = (left, right, 135.5) if axis == 'x' else (top, bottom, 164.5)
            # Independent 2 px endpoint error gives a conservative envelope
            # even where the numerator and denominator share an endpoint.
            def dist(delta, scale):
                return round(cm*(end-start+delta)/(j-i+scale), 2)
            yield ['291813', w, label, axis, start, end, i, j, cm,
                   dist(0, 0), dist(-4, 4), dist(4, -4)]


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--write', action='store_true')
    parser.add_argument('--photos', type=Path)
    args = parser.parse_args()
    spans = verify(args.photos)
    data = list(wall())
    outer = [p for p in data if p[2] == '两门最外侧门扇边缘跨度']
    assert len(outer) == 2
    assert all(max(spans[:2]) < row[-2] < row[-1] < spans[2] for row in outer)
    text = StringIO(newline='')
    csv.writer(text).writerows(data)
    path = BASE / '626-wall.csv'
    buf = text.getvalue().encode('utf-8-sig')
    if args.write:
        path.write_bytes(buf)
    assert path.read_bytes() == buf
    print('Verified seven photos, 16 gallery plates, 30 sightings and 12 measurements.')
    print('Plan spans in centimetres', spans, 'Door spans', [p[-3:] for p in outer])

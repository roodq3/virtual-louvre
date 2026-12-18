"""Salle 626. Verify 25 snapshot records + the additional celadon vase.

Locations refer to the 950 x 500 gallery view. The two vases share a group,
and pedestal numbers within the pair remain unresolved. Lamp identification
uses the oblique views and details in checkDavidWeillViews.py.
"""
import csv
from hashlib import sha256
from io import StringIO
import json
from pathlib import Path
import sys

base = Path(__file__).resolve().parent


def read(name):
    with (base / f'626-{name}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def check():
    audit = {r['ARK']: r for r in read('audit')}
    views = {p['ARK']: p for p in read('images') if p['复核图序'] == '1'}
    assert len(audit) == len(views) == len(read('seen')) == 25
    assert {p['ARK'] for p in read('seen')} == audit.keys()
    for p in read('seen'):
        r = views[p['ARK']]
        assert r['图片网址'] == p['馆方链接'] and r['复核署名'] == p['署名']
        assert len(bytes.fromhex(p['SHA-256'])) == 32 and int(p['图版宽像素']) > 0
    assert {o['馆藏号'] for o in audit.values() if 'Salle 626 ' not in o['复核位置']} == {'OA 12540'}
    linked = {r['arkId']: r for r in json.loads((base/'626-related.json').read_bytes())}
    assert linked['cl010114296']['objectNumber'][0]['value'] == 'OA 5213'
    assert linked['cl010114296']['currentLocation'] == 'non exposé'
    first, second = 'cl010113548', 'cl010114787'
    assert second not in audit and linked[second]['plateCount'] == 0
    for k, other, num in [(first, second, 'OA 5497 1'), (second, first, 'OA 5497 2')]:
        r = linked[k]
        assert r['objectNumber'][0]['value'] == num
        assert 'Salle 626 ' in r['currentLocation']
        assert linked[other]['url'] in {v['objectUrl'] for v in r['relatedWork']}
        assert linked[other]['objectNumber'][0]['value'] in r['title']
        assert [v['displayDimension'] for v in r['dimension']][:2] == ['57 cm', '26,6 cm']
    notes = read('readings')
    assert len(notes) == 26 and {p['ARK'] for p in notes} == set(audit) | {second}
    for p in notes:
        k = p['ARK']
        assert p['馆方档案'].endswith(k) and p['中文名称'] and p['英文名称']
        assert len(p['中文导读']) >= 30 and len(p['英文导读']) >= 110
        if k in audit:
            assert p['馆藏号'] == audit[k]['馆藏号']
        else:
            assert p['收录范围'] == '新版补查' and p['馆藏号'] == 'OA 5497 2'
    photo = base.parent/'public/rooms/291813.jpg'
    assert sha256(photo.read_bytes()).hexdigest() == '62501b26b954bea45063b209a9fff9ab5fefb22f55b9991b1afd072fab13152a'
    return {n['馆藏号']: n['ARK'] for n in notes}


def guides(ids):
    # Outer bounds of the objects on the central wall, read on the full image.
    # Use only the portrait frame for scale on the back wall. The closer
    # commode has a larger projection, so it gets a separate reference.
    def obj(n):
        return 'OA ' + str(n)

    vases = [obj('5497 1'), obj('5497 2')]
    stands = [obj(5058), obj(5061)]
    corners = [obj('5499 1'), obj('5499 2')]
    yield ['厅照', '画面内容', '候选ARK', '馆藏号', '识别范围', '左像素', '顶像素', '右像素', '底像素',
           '相对中线厘米', '取点下限厘米', '取点上限厘米']
    for label, numbers, left, top, right, foot, plane in [
        ('中央画框', ['INV 4114'], 384, 11, 560, 226, 'wall'),
        ('三门柜', [obj(5498)], 362, 316, 584, 461, 'cabinet'),
        ('座钟', [obj(6525)], 446, 205, 497, 316, 'cabinet'),
        ('左瓶', vases, 387, 236, 425, 317, 'cabinet'),
        ('右瓶', vases, 520, 236, 558, 316, 'cabinet'),
        ('左烛台', [obj(8173)], 286, 74, 352, 278, 'side'),
        ('右烛台', [obj(5314)], 594, 73, 655, 276, 'side'),
        ('左台座', stands, 281, 276, 364, 456, 'side'),
        ('右台座', stands, 579, 274, 660, 453, 'side'),
        ('左端角柜局部', corners, 0, 316, 50, 441, ''),
        ('右端角柜局部', corners, 894, 315, 949, 439, '')
    ]:
        assert 0 <= left < right < 950 and 0 <= top < foot < 500
        displacement = ['', '', '']
        if plane:
            px, cm, mid = (176, 135.5, 472) if plane == 'wall' else (222, 152.5, 473)
            delta = (left+right)/2-mid
            # Each edge of a silhouette, reference and midpoint can move 2 px.
            bounds = [(delta+d)*cm/(px+e) for d in [-4, 4] for e in [-4, 4]]
            displacement = [round(z, 2) for z in [delta*cm/px, min(bounds), max(bounds)]]
        yield ['291813', label, ' | '.join(ids[n] for n in numbers), ' | '.join(numbers),
               '单件' if len(numbers) == 1 else '组内待分', left, top, right, foot, *displacement]


def ratios():
    # Compare aspect ratios under the same lateral/vertical magnification.
    for width, height in [(38, 81), (38, 80)]:
        obs = ((width-4)/(height+4), (width+4)/(height-4))
        assert obs[0] < 26.6/57 < obs[1] < 38.5/59
        print('Vase width/height interval', *(round(n, 3) for n in obs))
    print('Pixels per cm, framed portrait and case front', round(176/135.5, 3), round(222/152.5, 3))


if __name__ == '__main__':
    source = check()
    buf = StringIO(newline='')
    csv.writer(buf).writerows(guides(source))
    data = buf.getvalue().encode('utf-8-sig')
    path = base/'626-landmarks.csv'
    if '--write' in sys.argv:
        path.write_bytes(data)
    assert data == path.read_bytes()
    ratios()
    print('626: 25 historical records, 1 additional vase, 26 readings and 11 sight lines verified.')


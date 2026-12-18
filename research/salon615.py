"""Rebuild the Abondant wall scale and check the register against local notices.

Coordinates in the sighting table refer to the full 1500-pixel museum plates,
never to an absolute palace axis. Comparisons do not assert pair order.
"""
from pathlib import Path
from hashlib import sha256
from PIL import Image
import argparse
import csv
import json
import gzip

folder = Path(__file__).resolve().parent


def table(name):
    with (folder / f'615-{name}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def save(name, headings, rows):
    with (folder / f'615-{name}.csv').open('w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(headings)
        w.writerows(rows)


def snapshot(ark):
    with gzip.open(folder.parent / 'public' / 'catalog' / (ark[:-3] + '.json.gz')) as f:
        return json.load(f)[ark]


def scales():
    notice = snapshot('cl010113513')
    assert notice['objectNumber'][0]['value'] == 'OA 11234'
    for s in ('3,35', '0,85', '0,80', '0,90', '1,10', '0,71', '2,99', '1,74', '0,19', '3,15', '1,60', '1,40'):
        assert s in notice['description']
    wall = 3.35 + .85
    assert abs(wall - 1.205 - 2.99) < .006
    measurements = []
    objects = []
    # Plate, subject, axis of symmetry, cornice base, intersection with
    # parquet, two vertical checks, left and right edges of the flat wall.
    # Read on 750 px proofs for convenience and export at native resolution.
    for plate, label, cx, top, base, y1, y2, left, right, expected, kind in [
        (1, '壁炉', 374, 105, 421, 178, 421, 72, 674, 3.15, '侧门扇'),
        (2, '大门与两面落地镜', 377, 91, 447, 177, 447, 74, 680, 3.15, '中门扇'),
        (3, '三窗与两处窗间板', 375, 112, 418, 355, 418, 92, 661, .85, '下护墙板'),
    ]:
        factor = (base - top) / wall
        check = (y2 - y1) / factor
        assert abs(check - expected) < .09
        measurements.append([plate, label, cx*2, top*2, base*2, left*2, right*2, wall,
                             round(factor*2, 3), round((right-left)/factor, 3),
                             kind, y1*2, y2*2, expected, round(check, 3), round(check-expected, 3)])
        # For a free-standing object the x-coordinate below is that of the
        # corresponding ray on the wall, not the centre of its footprint.
        def mark(x, y, number, identity, certainty='单件'):
            objects.append([plate, identity, number, certainty, 2*x, 2*y,
                            round((x-cx) / factor, 3), round((base-y) / factor, 3)])
        if plate == 1:
            mark(373, 337, 'OA 11238', '壁炉台')
            mark(374, 381, 'OA 11239', '炉背板')
            mark(374, 312, 'OA 6636', '单峰驼座钟')
            for x in (324, 423):
                mark(x, 310, 'OA 5151 1 / 2', '瓷执壶', '成对，次序待核')
            for x in (315, 431):
                mark(x, 258, 'OA 5144 1 / 2', '双枝壁灯', '成对，次序待核')
            for x in (322, 426):
                mark(x, 412, 'OA 5147 1 / 2', '壁炉陈设', '成对，次序待核')
        if plate == 2:
            for x in (126, 624):
                mark(x, 403, 'OA 11244 / 11245', '长沙发', '成对，次序待核')
            for x in (255, 493):
                mark(x, 402, '', '靠背椅', '仅记录形态')
        if plate == 3:
            for x in (265, 487):
                mark(x, 374, 'OA 11240 / 11241', '大靠墙桌', '依桌面宽度推定')
                mark(x, 333, 'OA 5154 1 / 2', '五枝烛台', '成对，次序待核')
            mark(375, 382, 'OA 11887', '中窗前扶手椅', '候选')
    save('scale', ['OA 11234 图序','画面','中心横像素','上沿纵像素','地坪纵像素','左界横像素','右界横像素',
                   '实高米','像素每米','所取区间宽米','复核物','纵像素一','纵像素二','馆方高度米',
                   '投影高度米','高度差米'], measurements)
    save('sightings', ['OA 11234 图序','对象','候选馆藏号','判读','横像素','纵像素','墙面右向米','墙面高度米'], objects)
    print(len(measurements), 'wall scale checks and', len(objects), 'sightings')


def validate(directory):
    audit = table('audit')
    images = table('images')
    assert len(audit) == len({r['ARK'] for r in audit}) == 32
    assert sum(bool(r['旧图序']) for r in images) == 96
    assert sum(bool(r['复核图序']) for r in images) == 95
    assert all('Salle 615' in r['复核位置'] for r in audit)
    texts = table('readings')
    assert len(texts) == 32
    assert len({r['中文介绍'] for r in texts}) == len({r['English description'] for r in texts}) == 32
    for t, r in zip(texts, audit):
        assert (t['ARK'], t['馆藏号']) == (r['ARK'], r['馆藏号'])
        assert t['中文题名'] and t['English title']
        assert len(t['中文介绍']) >= 35 and len(t['English description']) >= 100
    checks = table('comparison')
    assert len({r['ARK'] for r in checks}) == len(checks) == 37
    assert sum(r['来源组'] == '615 厅' for r in checks) == 32
    current = {(r['ARK'],r['复核图序']): r for r in images if r['复核图序']}
    for i,r in enumerate(checks):
        d = snapshot(r['ARK'])
        assert d['objectNumber'][0]['value'] == r['馆藏号']
        assert d['currentLocation'] == r['快照位置']
        if i < 32:
            assert audit[i]['ARK'] == r['ARK']
            assert current[r['ARK'],'1']['图片网址'] == r['馆图']
            assert current[r['ARK'],'1']['复核署名'] == r['署名']
        elif i < 36:
            assert r['较新位置'] == 'non exposé'
        else:
            assert r['馆藏号'] == 'E 774' and not r['馆图']
            assert 'Musée de la musique' in r['较新位置']
    for r in table('sources'):
        if r['馆藏号']:
            assert current[r['ARK'],r['图序']]['图片网址'] == r['来源']
        if directory:
            f = directory / r['文件']
            assert sha256(f.read_bytes()).hexdigest() == r['SHA-256']
            with Image.open(f) as im:
                assert im.size == (int(r['宽']),int(r['高']))
                im.verify()
    print('615. Checked 32 room records, four companion chairs and one earlier instrument candidate.')


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--photos', type=Path)
    args = p.parse_args()
    scales()
    validate(args.photos)

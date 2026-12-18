"""Recheck the two cabinets, the two salons and the south opening in 617.
No network access. Pass --photos with the local reference directory to verify JPEGs.
"""
import argparse
import csv
import hashlib
import io
import json
from pathlib import Path
from statistics import median
from PIL import Image

root = Path(__file__).resolve().parent


def table(name):
    with (root / ('617-' + name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def verify(folder):
    rows = {r['ARK']: r for r in table('audit')}
    images = {(r['ARK'], r['复核图序']): r for r in table('images') if r['复核图序']}
    comparison = table('comparison')
    assert len(rows) == len(comparison) == len({r['ARK'] for r in comparison}) == 65
    assert len(images) == sum(int(r['复核图数']) for r in rows.values())
    cases = {1: set(), 2: set()}
    for i, r in enumerate(comparison):
        ark = r['ARK']
        assert int(r['序号']) == i
        old = rows[ark]
        assert r['馆藏号'] == old['馆藏号'] and r['较新位置'] == old['复核位置']
        assert r['馆图'] == images[ark, '1']['图片网址']
        assert r['署名'] == images[ark, '1']['复核署名']
        assert len(bytes.fromhex(r['首图 SHA-256'])) == 32
        for n in cases:
            if 'Vitrine ' + str(n) in r['较新位置']:
                cases[n].add(r['馆藏号'])
    assert cases[1] == {'OA 10939', 'OA 10940', 'OA 10941', 'OA 11995', 'OA 11996', 'OA 10545'}
    assert cases[2] == {'OA 9589', 'OA 5190 1', 'OA 5190 2', 'OA 5169 1', 'OA 5169 2', 'OA 10541'}
    assert [r['馆藏号'] for r in comparison if '617' not in r['较新位置']] == ['OA 6526']
    extra, = table('additions')
    assert extra['ARK'] not in rows and extra['馆藏号'] == 'OA 11293'
    assert 'Versailles' in extra['2025年6月位置'] and '617' in extra['复核位置']
    rows[extra['ARK']] = extra
    readings = table('readings')
    assert [r['ARK'] for r in readings] == list(rows)
    assert len({r['中文介绍'] for r in readings}) == len({r['English description'] for r in readings}) == len(rows)
    for item in readings:
        assert item['馆藏号'] == rows[item['ARK']]['馆藏号']
        assert item['中文题名'] and item['English title']
        assert len(item['中文介绍']) >= 35 and len(item['English description']) >= 75
    sources = {r['照片']: r for r in table('sources')}
    assert len(sources) == 11
    sight = table('sightings')
    seen = set()
    for mark in sight:
        ref = sources[mark['照片']]
        for dim, key in [('横像素', '宽'), ('纵像素', '高')]:
            assert 0 < int(mark[dim]) < int(ref[key]), mark
        if mark['候选 ARK']:
            keys = mark['候选 ARK'].split(' / ')
            assert ' / '.join(rows[a]['馆藏号'] for a in keys) == mark['候选馆藏号']
            seen.update(keys)
    assert len(seen) == 54 and len(sight) == 85
    assert {s['照片'] for s in sight if s['候选 ARK'] == extra['ARK']} == {'343009', '80288946', '67228303'}
    if folder:
        data = (folder / 'OA11293.json').read_bytes()
        assert hashlib.sha256(data).hexdigest() == extra['档案摘要']
        assert json.loads(data)['currentLocation'] == extra['复核位置']
        for name, r in sources.items():
            path = (root.parent / 'public/rooms' if name == '343009' else folder) / (name + '.jpg')
            assert hashlib.sha256(path.read_bytes()).hexdigest() == r['SHA-256']
            with Image.open(path) as im:
                assert im.size == (int(r['宽']), int(r['高']))
                im.verify()
    print(len(rows)-1, 'historical accessions, 1 additional cabinet,', len(images), 'museum images')
    print(len(sight), 'points,', len(seen), 'possible accessions including pairs')


def scale(write):
    # 2014 MO140963. Use transverse and vertical extents independently.
    # Long edges of the commodes only. Do not use the receding side panels.
    sticks = [
        ('OA 11293', '宽', 91, 235, 1.13),
        ('OA 11293', '高', 362, 474, .87),
        ('OA 9589', '宽', 710, 855, 1.255),
        ('OA 9589', '高', 361, 475, .873),
        ('OA 10545', '高', 166, 289, 1.0),
        ('OA 10541', '高', 150, 247, .82),
    ]
    scales = [(b-a)/size for _, _, a, b, size in sticks]
    ref = median(scales)
    # Conservative reading envelope: endpoints at ±2 px, across all sticks.
    low = min((b-a-4)/size for _, _, a, b, size in sticks)
    high = max((b-a+4)/size for _, _, a, b, size in sticks)
    buf = io.StringIO(newline='')
    writer = csv.writer(buf)
    writer.writerow(['照片', '标志', '方向', '起点像素', '终点像素', '标尺米', '像素每米', '中值推算米', '下界米', '上界米'])
    for (inv, side, a, b, size), rate in zip(sticks, scales):
        writer.writerow([343009, inv, side, a, b, size, round(rate, 3), '', '', ''])
    for item, side, a, b in [
        ('南门内口', '宽', 359, 590), ('南门内口', '高', 48, 491),
        ('东侧一号柜玻璃', '宽', 27, 292), ('西侧二号柜玻璃', '宽', 660, 923),
        ('两柜外端间距', '宽', 27, 923),
    ]:
        writer.writerow([343009, item, side, a, b, '', round(ref, 3), round((b-a)/ref, 3),
                         round((b-a-4)/high, 3), round((b-a+4)/low, 3)])
    path = root / '617-scale.csv'
    data = buf.getvalue().encode('utf-8-sig')
    if write:
        path.write_bytes(data)
    assert path.read_bytes() == data
    print('Central estimate', round(ref, 3), 'pixels/m, wall-face distances only')


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('--photos', type=Path)
    cli.add_argument('--write', action='store_true')
    args = cli.parse_args()
    verify(args.photos)
    scale(args.write)


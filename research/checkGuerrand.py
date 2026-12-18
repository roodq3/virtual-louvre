"""Salle 625. Verify the evidence and reconstruct image-space guides, never world positions."""
import csv
from hashlib import sha256
from io import StringIO
from itertools import product
from pathlib import Path
import re
import sys

base = Path(__file__).resolve().parent


def read(key):
    with (base / f'625-{key}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def check_sources():
    objects = {r['ARK']: r for r in read('audit')}
    readings = read('readings')
    assert len(objects) == len(readings) == 14
    assert {r['ARK'] for r in readings} == set(objects)
    active = {k for k, o in objects.items() if 'Salle 625 ' in o['复核位置']}
    retired = set(objects) - active
    assert {objects[k]['馆藏号'] for k in retired} == {'V 6159', 'OA 12209'}
    assert all(objects[k]['复核位置'] == 'non exposé' for k in retired)
    for r in readings:
        obj = objects[r['ARK']]
        assert r['馆藏号'] == obj['馆藏号'] and r['馆方档案'] == obj['馆方档案']
        assert r['中文名称'] and r['英文名称']
        assert re.search('[一-鿿]', r['中文导读']) and re.search('[A-Za-z]', r['英文导读'])
        assert not re.search(r'误差|待核|推算|建模|后续|偏差|复核|坐标|开发|修复进度|TODO|github|https?://',
                             r['中文导读'] + r['英文导读'], re.I)

    photos = read('references')
    refs = {r['编号']: r for r in photos}
    assert len(refs) == len(photos) == 22
    covers = {k for k in refs if refs[k]['类型'] == '馆方首图'}
    assert covers == objects.keys() - {'cl010211722'}
    images = {(r['ARK'], r['图片网址']): r for r in read('images')}
    for k, r in refs.items():
        file = base / r['存放位置']
        assert sha256(file.read_bytes()).hexdigest() == r['SHA-256'], file
        assert r['署名'] and r['图片网址'].startswith('https://')
        if k in covers:
            image = images[k, r['图片网址']]
            assert image['复核图序'] == '1' and image['复核署名'] == r['署名']
            assert r['图片页或档案'] == objects[k]['馆方档案']
        elif k != '291812':
            assert r['图片页或档案'].endswith('?curid=' + k)
            assert 'Tangopaso' in r['署名']
    assert refs['135166670']['宽像素'] == '960' and refs['135166670']['高像素'] == '1280'
    assert 'Hauteur 1,74 m' in objects['cl010211722']['尺寸']
    assert 'Hauteur 315 cm · Largeur 120 cm' in objects['cl010115975']['尺寸']

    groups = [{k for k, r in objects.items() if r['馆藏号'] in pair} for pair in
              [('OA 10477', 'OA 10478'), ('OA 11164', 'OA 11165'), ('OA 5249 1', 'OA 5249 2')]]
    pairs = set.union(*groups)
    assert len(pairs) == 6
    seen = set()
    old = set()
    points = read('landmarks')
    assert len(points) == len({(r['图号'], r['部位']) for r in points}) == 49
    for p in points:
        k = p['图号']
        ref = refs[k]
        ids = set(p['候选ARK'].split('|'))
        assert ids <= objects.keys()
        assert 0 <= int(p['原图X']) < int(ref['宽像素'])
        assert 0 <= int(p['原图Y']) < int(ref['高像素'])
        if ids & pairs:
            assert ids in groups and p['识别范围'] == '成组'
        else:
            assert len(ids) == 1 and p['识别范围'] == '单件'
        if k in {'66771644', '66771674', '66771695'}:
            assert ids <= retired
            old |= ids
        else:
            assert ids <= active
            if k in {'cl010115975', '291812', '68365741', '135166670'}:
                seen |= ids
            if k == '50509348':
                assert '不用于归号' in p['取点说明']
    assert seen == active and old == retired


def harp():
    # Tangopaso, Commons 135166670. Original file in our evidence set is 960 x 1280.
    # The ordered paths are image-space guides. Only the y axis is normalised.
    paths = {
        '外弧': [(329, 383), (332, 359), (355, 342), (401, 369), (420, 355),
               (456, 169), (499, 77), (556, 26), (602, 8), (647, 21), (682, 55),
               (696, 113), (673, 190), (668, 240), (637, 269), (634, 333)],
        '内弧': [(340, 416), (405, 432), (447, 409), (469, 357), (501, 231),
               (535, 183), (557, 166), (585, 175), (596, 269), (597, 333)],
        '前柱': [(597, 333), (634, 333), (582, 1118), (566, 1153), (534, 1150), (523, 1115)],
        '共鸣箱': [(340, 416), (405, 432), (514, 1090), (524, 1150), (432, 1189)],
        '琴弦固定线': [(377, 430), (405, 585), (439, 748), (477, 890), (505, 999), (529, 1091)],
        '底座': [(399, 1152), (436, 1189), (538, 1159), (636, 1094), (641, 1150),
               (598, 1186), (535, 1230), (424, 1248), (398, 1228)],
        '琴脚': [(435, 1256)]
    }
    yield ['图号', '轮廓', '序号', '原图X', '原图Y', '纵向投影厘米', '下限厘米', '上限厘米']
    for path, points in paths.items():
        for i, (x, y) in enumerate(points, 1):
            assert 0 <= x < 960 and 8 <= y <= 1256

            def projected(top, foot, point):
                return 174 * (foot - point) / (foot - top)

            z = projected(8, 1256, y)
            values = [projected(*v) for v in product((3, 13), (1251, 1261), (y - 5, y + 5))]
            yield ['135166670', path, i, x, y, round(z, 2),
                   round(max(0, min(values)), 2), round(min(174, max(values)), 2)]


def door():
    # Symmetric elevation, measured in the 920 px wide reproduction of cl010115975.
    # Catalogue does not specify which dimension pair belongs to each component.
    yield ['图号', '参考宽像素', '取点', '左X', '右X', '顶Y', '底Y', '条件高度厘米',
           '横向投影厘米', '下限厘米', '上限厘米']
    for label, left, right in [('门扇净宽', 344, 536), ('外框跨度', 335, 546), ('后墙中央平面', 320, 560)]:
        for height in [315, 300]:
            span = right - left
            rise = 619 - 109
            yield ['cl010115975', 920, label, left, right, 109, 619, height,
                   round(height * span / rise, 2), round(height * (span - 6) / (rise + 6), 2),
                   round(height * (span + 6) / (rise - 6), 2)]


def report(key, rows, write):
    sink = StringIO(newline='')
    csv.writer(sink).writerows(rows)
    data = sink.getvalue().encode('utf-8-sig')
    path = base / f'625-{key}.csv'
    if write:
        path.write_bytes(data)
    assert path.read_bytes() == data, path


if __name__ == '__main__':
    assert sys.argv[1:] in ([], ['--write'])
    check_sources()
    report('harp', harp(), '--write' in sys.argv)
    report('door', door(), '--write' in sys.argv)
    print('625: 14 bilingual entries, 22 files, 49 landmarks, harp and door guides verified.')

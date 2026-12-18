"""Reconcile historical photograph marks in Landau (609), cases 1 and 4.

Read-only by default. --write regenerates the two review CSVs. Optional --photos
checks local Commons originals / study thumbnails against the source ledger.
No network calls or changes to the guide. The numbers in the photograph
are exhibit labels, not ARKs. Instrument sets get one mark per accession.
"""
import argparse
import csv
import hashlib
import io
from pathlib import Path
import re
from urllib.parse import urlparse


ROOT = Path(__file__).resolve().parent
PLATE = 86222734
WIDTH, HEIGHT = 760, 1189
GROUPS = {**dict.fromkeys(range(11, 13), 86260106),
          **dict.fromkeys(range(13, 16), 86260071),
          **dict.fromkeys(range(16, 19), 86260106),
          **dict.fromkeys(range(19, 23), 86260071)}
# Photo pixels from the uncropped cabinet view. x increases to the right,
# y down. Choose a leg, hinge, box or engraving, not the empty centre.
# (accession suffix, x, y, legible label, detail photo(s), distinguishing feature)
MARKS = [
    ('10811', 196, 225, None, [86235769], '左上，圆形转轴与伸向右上方的粗弧臂'),
    ('10816', 180, 452, None, [86236796], '左上第二排，两条黑尺以两根浅色斜杆相连'),
    ('10819', 81, 552, 16, [86263456], '三件琴形分规最左，窄卵形深色环'),
    ('10821', 113, 552, 17, [86263493], '三件琴形分规中间，亮色圆环，双脚接近左件长度'),
    ('10820', 146, 552, 18, [86263530], '三件琴形分规最右，双脚最短'),
    ('10815', 102, 700, 11, [86263287], '两支竖笔左侧，上端有小球，长尖朝下'),
    ('10809 B', 127, 708, 12, [86263327], '两支竖笔右侧，笔身下段有侧向小旋钮'),
    ('10818', 268, 739, 13, [86231749], '三支横笔最下，笔尖外露，长度最短'),
    ('10823', 255, 716, 14, [86231761], '三支横笔中间，两端均有纵向开槽'),
    ('10817', 245, 692, 15, [86231704], '三支横笔最上，细长轴一端带狭槽'),
    ('10802', 229, 631, 19, [86262310], '左侧折尺组合的外直角，局部白底图须配合整组照片'),
    ('10804', 276, 609, 20, [86263350], '直角内最下，宽身并有切角'),
    ('10177', 274, 585, 21, [86263423], '直角内中间，短而细，另一端未被柜框挡住'),
    ('10798', 276, 562, 22, [86263391], '直角内最上，折叠端有圆钮，表面有花纹'),
    ('10831', 178, 842, None, [86225067], '左上层板，黑盒在左，浅色扇片在右'),
    ('10827', 514, 835, 5, [86225338], '右上层板左部，红色烫金长盒在器具后方'),
    ('10829', 191, 1060, None, [86225281, 86225246], '左下层板，棕色外盒、白色扇片、右端三脚规'),
    ('10832', 523, 1055, None, [86225006], '右下层板左部，展开的金色折尺、半圆量角器'),
    ('10833', 648, 1064, None, [86224868], '右下层板右部，直角折尺下有深色长盒'),
    ('10803', 564, 713, None, [86235360], '右扇下部，张开的两臂之间有水平横杆'),
    # Distinctive shapes in the right-hand pane. No separately labelled detail.
    ('10800', 535, 245, None, [], '右扇最上，人腿轮廓，两端向外撇'),
    ('10812', 468, 413, None, [], '右扇第二排靠柜框，弧臂与长右脚，左脚受遮挡'),
    ('10814', 535, 409, None, [], '右扇第二排中间，小弧臂、两侧突出的调节柄'),
    ('10796', 612, 437, None, [], '右扇第二排最右，半圆环与直底边'),
    ('10748', 592, 576, None, [], '右扇第三排最右，实心扇面与斜尺'),
]
# Leave the pin blank when a comparison is ambiguous. Preserve the identity
# conflict from the photo title so a later import cannot assign it silently.
PENDING = {
    '10805': (86231961, '左上层板8号顶部有旋钮，脚端内弯，长约29厘米，照片标题却作 OA 10807'),
    '10807': (86231961, '照片标题作此号，馆图顶端无旋钮，长16.5厘米，与左上层板8号不合'),
    '10806': (None, '右扇第三排有三脚器，部分脚尖重叠，单凭长度难以排除其他候选'),
    '10809 A': (None, '左扇12号只对应 B，不能据此推定同组分规的位置'),
    '10808 A': (None, '右扇中缝遮挡，尚无两件同组分规的可辨标签'),
    '10808 B': (None, '右扇第三排左侧与此件外形接近，缺少同组对照'),
    '10782': (None, '右上层板最右有深浅相间的算筹，柜框遮挡，需另一视角'),
    '10783': (None, '右上层板有第二组浅色算筹，外盒不完整，需另一视角'),
}


def rows(name):
    with (ROOT / ('609-' + name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def references(number, count, photos=None):
    audit = rows('audit')
    cabinet = {r['馆藏号']: r for r in audit if r['2025年6月位置'].endswith(f', Vitrine {number}')}
    assert len(audit) == 119 and len(cabinet) == count
    assert all(r['复核位置'] == r['2025年6月位置'] for r in cabinet.values())
    plates = {r['ARK']: r for r in rows('images') if r['复核图序'] == '1'}
    refs = rows(f'case{number}-sources')
    by_key = {r['索引']: r for r in refs}
    assert len(refs) == len(by_key) == {1: 58, 4: 23}[number]
    for key, r in by_key.items():
        assert re.fullmatch('[a-f0-9]{64}', r['SHA256'])
        assert int(r['宽']) > 0 and int(r['高']) > 0
        if key.startswith('cl'):
            assert r['图像'] == plates[key]['图片网址']
            assert r['署名'] == plates[key]['复核署名']
            continue
        assert r['署名'] == 'Rama' and r['拍摄日期'] == '2019-07-12'
        assert r['许可'] == 'https://creativecommons.org/licenses/by-sa/3.0/fr/'
        assert urlparse(r['原页']).hostname == 'commons.wikimedia.org'
        assert urlparse(r['图像']).hostname in ('upload.wikimedia.org', 'thumb.wikimedia.org')
        if photos:
            path = photos / (key + ('-original' if int(key) == PLATE else '') + '.jpg')
            assert hashlib.sha256(path.read_bytes()).hexdigest() == r['SHA256'], path
    return cabinet, by_key


def reconcile(photos=None):
    cabinet, by_key = references(1, 33, photos)
    seen = set()
    full = by_key[str(PLATE)]
    assert [full['宽'], full['高']] == ['3276', '5125']
    assert round(WIDTH * 5125 / 3276) == HEIGHT
    out = io.StringIO(newline='')
    writer = csv.writer(out)
    writer.writerow(['ARK', '馆藏号', '题名', '柜号', '图上标号', '考证状态', '全景索引',
                     '原图横像素', '原图纵像素', '局部索引', '组合图索引', '识别依据或疑点', '馆方档案'])
    used = {str(PLATE)}
    labels = set()
    positions = set()
    for code, x, y, label, details, note in MARKS + [
        (c, None, None, None, [k] if k else [], n) for c, (k, n) in PENDING.items()
    ]:
        inv = 'OA ' + code
        work = cabinet[inv]
        ark = work['ARK']
        assert ark not in seen and by_key[ark]['原页'] == work['馆方档案']
        seen.add(ark)
        used.add(ark)
        group = GROUPS.get(label)
        if group:
            used.add(str(group))
        for photo in details:
            used.add(str(photo))
            if code not in PENDING:
                assert '-' + inv + '-' in by_key[str(photo)]['文件标题或档案号'], inv
        if label:
            assert label not in labels
            labels.add(label)
        if code in PENDING:
            status = '编号冲突' if details else '待核'
            u = v = ''
        else:
            status = '局部与馆图比对' if details else '轮廓候选'
            assert 0 < x < WIDTH and 0 < y < HEIGHT
            assert x < 307 or 446 < x < 722
            assert all((x-a)**2 + (y-b)**2 > 16**2 for a, b in positions)
            positions.add((x, y))
            u, v = round(x * 3276 / WIDTH), round(y * 5125 / HEIGHT)
        writer.writerow([ark, inv, work['题名'], 1, label, status, PLATE, u, v,
                         ' '.join(map(str, details)), group, note, work['馆方档案']])
    assert len(seen) == len(cabinet) and used == set(by_key)
    assert labels == {5, *range(11, 23)} and len(positions) == 25
    return out.getvalue().encode('utf-8-sig')


# In case 4 the two openings are separated by the central mullion.
# Coordinates read on the 745 x 1088 study view of 3556 (no crop).
MIDDLE = [
    ('HG 983,003,0004', 520, 479, [86299779], '黑色立柱上方，双支架之间悬一条横置棱镜'),
    ('OA 10773', 497, 656, [86293363, 86293370], '立柱前方横放，银色包头带环'),
    ('OA 10775', 592, 649, [86299687], '中层三件磁石最左，短圆筒，上缘有金色包边'),
    ('OA 10776', 620, 658, [86299687], '中层三件磁石最前，矮而扁，底缘有金色包边'),
    ('OA 10774', 650, 635, [86299687], '中层三件磁石最右，长方形，上下有银色花边'),
]
LOWER = [
    ('OA 10769', 100, 901, [86299425, 86299435], '最左，三足支架顶端的圆片与敞开的红色小盒'),
    ('OA 10768', 250, 944, [86298959, 86298967], '小盒右侧矮台上的黑色袖珍圆筒'),
    ('OA 10767', 285, 841, [86297224], '左扇后排铜镜筒，旁有上窄下宽的木盒和零件盘'),
    ('OA 10573', 460, 945, [86298491, 86298534, 86298568, 86300295],
     '右扇下层中缝遮挡镜身，取绿色台座为锚点，高木箱与零件盘在右'),
]


def optics(photos=None):
    cabinet, refs = references(4, 9, photos)
    plate = '86295533'
    other = '86295524'
    assert (refs[plate]['宽'], refs[plate]['高']) == ('960', '1402')
    assert 'IMG 3556' in refs[plate]['文件标题或档案号']
    assert 'IMG 3555' in refs[other]['文件标题或档案号']
    assert len({item[0] for item in MIDDLE + LOWER}) == len(cabinet)
    seen = {plate, other}
    out = io.StringIO(newline='')
    writer = csv.writer(out)
    writer.writerow(['ARK', '馆藏号', '题名', '柜号', '层位', '考证状态', '全景索引',
                     '对照全景索引', '横像素', '纵像素', '局部索引', '识别依据', '馆方档案'])
    for inv, x, y, details, note in MIDDLE + LOWER:
        work = cabinet[inv]
        ark = work['ARK']
        assert 0 < x < 304 or 434 < x < 675
        assert 462 < y < 675 or 700 < y < 1000
        level = '中' if y < 675 else '下'
        assert (level == '中') == (inv in {r[0] for r in MIDDLE})
        if inv.startswith('HG '):
            assert ark == 'cl010436412' and work['复核图数'] == work['旧图数'] == '0'
            assert ark not in refs
            status = '局部编号比对，无馆图'
        else:
            assert refs[ark]['原页'] == work['馆方档案']
            seen.add(ark)
            status = '局部与馆图比对'
        for photo in details:
            seen.add(str(photo))
            title = refs[str(photo)]['文件标题或档案号']
            if inv in ('OA 10775', 'OA 10776'):
                # Photo titled for OA 10774 also contains the two smaller magnets.
                assert photo == 86299687 and 'OA 10774-' in title
                status = '合照形态候选'
            else:
                assert '-' + inv.removeprefix('HG ').replace(',', '.') + '-' in title
        writer.writerow([ark, inv, work['题名'], 4, level, status, plate, other,
                         round(x * 960 / 745), round(y * 1402 / 1088),
                         ' '.join(map(str, details)), note, work['馆方档案']])
    assert seen == set(refs)
    return out.getvalue().encode('utf-8-sig')


def check_readings():
    expected = {r['ARK']: r for r in rows('audit')}
    records = rows('readings')
    assert len(records) == len(expected) == 119
    for row in records:
        work = expected.pop(row['ARK'])
        assert row['馆藏号'] == work['馆藏号']
        assert row['馆方题名'] == work['题名']
        assert row['馆方档案'] == work['馆方档案']
        assert row['中文名称'] and row['英文名称']
        assert len(row['中文导读']) >= 40 and len(row['英文导读']) >= 100
        assert not re.search('考证|柜号|待核|坐标|误差|偏差|建模|复核|开发|估位', row['中文导读'])
        assert not re.search('metadata|inventory number|reconstruction|coordinates|calibration',
                             row['英文导读'], re.I)
    for language in ('中文导读', '英文导读'):
        assert len(set(r[language] for r in records)) == len(records)
    assert not expected
    print('119 distinct Chinese and English readings checked by accession, ARK and catalogue title.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--photos', type=Path)
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    for number, build in [(1, reconcile), (4, optics)]:
        blob = build(args.photos)
        result = ROOT / f'609-case{number}.csv'
        if args.write:
            result.write_bytes(blob)
        assert result.read_bytes() == blob
    check_readings()
    print('609 case 1. 33 accessions, 20 detail matches, 5 silhouette candidates, 8 pending.')
    print('609 case 4. 9 accessions, 6 detail matches, 1 labelled photograph, 2 group candidates.')

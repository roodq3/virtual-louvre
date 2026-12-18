"""Scale the three Flora tapestries independently, retaining cross-checks.
The projective reconstruction is limited to the wall in Commons 68365358.
The photographs have no bearing on the present display status.
"""
import argparse
import hashlib
from pathlib import Path
import re
from cressent604 import table, export, project

main = 68365358
central = 'OA 11327'
left = 'OA 10444'
right = 'OA 10443'
tapestries = {
    left: [(464, 379), (600, 339), (607, 643), (467, 642)],
    central: [(612, 337), (869, 263), (890, 649), (621, 642)],
    right: [(888, 254), (1190, 161), (1233, 673), (909, 659)],
}
books = 'OA 5460 | OA 5462'
seats = 'OA 11200 | OA 11201'
desks = 'OA 6313 | OA 6166'
photos = {
    main: ('2018-04-06', 1280, 960, [
        (left, 533, 503, '同图比对', '左幅，花架下方悬荡的秋千，两边花丛'),
        (central, 739, 482, '同图比对', '中幅，花环拱顶下成群的人物与前景花丛'),
        (right, 1035, 474, '同图比对', '右幅，三角形花架下托花篮的小爱神，右方枝头有鸟'),
        ('MR 1693', 712, 649, '近照复核', '胸像在中央挂毯下方，左右各有一座小型展罩'),
        ('OA 5049', 706, 711, '同图比对', '黑色石面，双柱式鎏金雕花桌足，下方交叉撑枨'),
        (books, 508, 698, '同对待分', '左柜三扇门，黄铜饰中央门，两侧玻璃后垂浅色织物'),
        (books, 1047, 745, '同对待分', '右柜正面中央门有浮雕，左右窄立柱镶金色叶饰'),
        (seats, 604, 691, '同组待分', '靠墙桌左侧的褐色皮面扶手椅，椅背底部被截挡'),
        (seats, 866, 723, '同组待分', '靠墙桌右侧的皮面扶手椅，椅背鎏金，椅臂向前转下'),
        (desks, 437, 783, '桌面待分', '近桌红棕色皮面，抽屉中心为金色叶饰，侧面有圆形涡卷'),
        (desks, 77, 747, '桌面待分', '远桌皮面呈暗色，可见铜饰抽屉面与内弯桌腿'),
        ('OA 5432 BIS A', 476, 917, '局部比对', '展台地毯的蓝黑底、外缘金色卷叶和大圆形开光'),
    ]),
    68365383: ('2018-04-06', 500, 375, [
        ('INV 4101', 248, 191, '同图比对', '红色飘带、云端人物及持旗天使，金边内有深色纹带'),
    ]),
    158386601: ('2025-01-10', 500, 667, [
        ('MR 1693', 255, 334, '近照题名', '眉间紧蹙、短鬈发、肩上的衣褶、圆底座，背景为红墙与花环边饰'),
    ]),
}


def scale(audit, write):
    def dimensions(number):
        def measure(axis):
            val = re.search(axis + r' ([\d,]+) cm', audit[number]['尺寸'])[1]
            return float(val.replace(',', '.')) / 100
        return measure('Longueur'), measure('Hauteur')

    rows = [['标定幅', '待核幅', '实景编号', '待核幅四角像素', '左沿米', '右沿米',
             '估宽米', '估高米', '馆方首组宽米', '馆方首组高米', '宽差厘米', '高差厘米']]
    for source, points in tapestries.items():
        to = project(points, *dimensions(source))
        for dest, corners in tapestries.items():
            a, b, c, d = (to(*p) for p in corners)
            x0, x1 = (a[0]+d[0])/2, (b[0]+c[0])/2
            w, h = x1-x0, (a[1]+b[1]-c[1]-d[1])/2
            span, rise = dimensions(dest)
            if source == dest:
                assert abs(span-w) < 1e-7 and abs(rise-h) < 1e-7
            elif source == central:
                assert abs(span-w) < .032 and abs(rise-h) < .02
                assert x1 < 0 if dest == left else x0 > dimensions(central)[0]
            rows.append([source, dest, main, str(corners),
                         *(f'{f:.3f}' for f in (x0, x1, w, h, span, rise)),
                         f'{100*(w-span):.2f}', f'{100*(h-rise):.2f}'])
    export('603-wall.csv', rows, write)


def check(folder, write):
    audit = {r['馆藏号']: r for r in table('603-audit.csv')}
    assert len(audit) == 19 and all(r['复核位置'] == 'non exposé' for r in audit.values())
    texts, images = table('603-readings.csv'), table('603-images.csv')
    assert len(texts) == len(audit) and len(images) == 122
    assert {r['馆藏号'] for r in texts} == set(audit)
    assert len({r['中文名称'] for r in texts}) == len({r['英文名称'] for r in texts}) == 19
    for item in texts:
        row = audit[item['馆藏号']]
        assert (row['题名'], row['ARK'], row['馆方档案']) == (item['馆方题名'], item['ARK'], item['馆方档案'])
        assert re.search('[一-龥]', item['中文导读']) and len(item['中文导读']) >= 42
        assert re.search('[a-z]', item['英文导读']) and len(item['英文导读']) >= 100
        plates = [r for r in images if r['ARK'] == row['ARK']]
        for old, new in [('旧图序', '旧图数'), ('复核图序', '复核图数')]:
            assert sorted(int(r[old]) for r in plates if r[old]) == list(range(1, 1 + int(row[new])))
    rows = [['日期','实景','摄影','许可','像素','中心像素','百分比','馆藏号','ARK','辨认依据','局部特征','馆方档案','取样图SHA256']]
    stored = {} if write else {r['实景']: r['取样图SHA256'] for r in table('603-angles.csv')}
    seen = set()
    for key, (date, w, h, marks) in photos.items():
        url = f'https://commons.wikimedia.org/?curid={key}'
        if folder:
            from PIL import Image
            path = folder / ('main603.jpg' if key == main else f'{key}.jpg')
            with Image.open(path) as im:
                assert im.size == (w, h)
                im.verify()
            digest = hashlib.sha256(path.read_bytes()).hexdigest()
        else:
            digest = stored[url]
        assert re.fullmatch('[0-9a-f]{64}', digest)
        for number, x, y, status, detail in marks:
            assert 0 < x < w and 0 < y < h
            names = number.split(' | ')
            seen.update(names)
            refs = [audit[n] for n in names]
            rows.append([date, url, 'Tangopaso', 'Public domain', f'{w} × {h}', f'{x},{y}',
                         f'{100*x/w:.2f},{100*y/h:.2f}', number,
                         ' | '.join(t['ARK'] for t in refs), status, detail,
                         ' | '.join(t['馆方档案'] for t in refs), digest])
    assert len(seen) == 13
    export('603-angles.csv', rows, write)
    scale(audit, write)
    print('603:',len(rows)-1, 'marks in',len(photos),'views,',len(seen),'candidate accessions, 9 scale checks')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--photos', type=Path)
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    if args.write and not args.photos:
        parser.error('supply the three photographs to regenerate the ledger')
    check(args.photos, args.write)


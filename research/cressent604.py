"""Historical points and wall scale in the Cressent room. No network required.
Coordinates are measured on the indicated Wikimedia Commons rendition.
The planar transformation must never be applied to the furniture or floor.
"""
from argparse import ArgumentParser
from pathlib import Path
import csv
import hashlib
import io
import re

root = Path(__file__).resolve().parent
# Accession candidates, horizontal and vertical positions in pixels, evidence.
group = "MR 3438 | MR 3439"
views = {
    78729251: ("2019-03-29", "Tangopaso", "Public domain", 1280, 960, [
        ("OAR 67", 536, 386, "同图比对", "红墙挂毯，左侧台阶和圆柱上的蓝色织物，右侧公牛和正在牵制它的人物"),
        ("OA 5034", 836, 870, "同图比对", "地毯金色边缘，蓝底和花环中央圆形开光，外侧矩形卷叶开光"),
        ("OA 6600", 578, 744, "同图比对", "前桌横板中心菱形贴饰、两端下弯的鎏金叶饰与弧足"),
        ("OA 7805", 1138, 658, "局部候选", "远桌部分被座椅遮蔽，屈曲桌缘、鎏金弯足，须另拍正面确认"),
        ("OA 10900", 298, 699, "局部候选", "左柜一端的交叉细线与锁孔形涡卷、斜向拼花和转角铜饰"),
        ("OA 6868", 811, 646, "局部候选", "右柜面板中央的铜饰和两层抽屉，高背椅遮住右半边"),
        (group, 355, 607, "组内顺序未定", "左侧双耳杯，器口外撇、腹部浮雕、方形底座"),
        (group, 832, 591, "组内顺序未定", "右侧同式双耳杯，无法从这张照片确定个体编号"),
        ("OA 6528", 641, 589, "同图比对", "中间青铜群像举起右臂，向右下方伸出蛇身，核对 2025 年近照"),
        ("OA 5090", 621, 655, "文字候选", "中央靠墙桌，金色雕花桌裙及浅色大理石顶，单体照片缺失"),
        ("OA 10537", 1261, 515, "局部候选", "蓝墙边时钟上方跨坐人物、白表盘及穿空的底托"),
        ("OA 10454", 1257, 632, "局部候选", "右缘抽屉正面的浅色放射状铜饰，参照 2025 年局部照"),
    ]),
    141638163: ("2023-12-01", "Shonagon", "CC0", 500, 432, [
        ("OA 5521", 286, 303, "近照题名", "蓝墙前横向展开的书桌，后方是挂毯，左端有文件架"),
        ("OA 5522", 100, 107, "同图比对", "桌后上部覆金的横向收纳架和圆形钟，顶端为人物"),
        ("OA 5522 BIS", 86, 181, "组合候选", "上方文件架正下方，受书桌遮挡，待另角度核对下部"),
    ]),
    158454231: ("2025-01-10", "Tangopaso", "Public domain", 500, 375, [
        ("OA 12527", 246, 237, "近照题名", "炉前两组鎏金人物与相连的栏杆"),
        ("SN 731", 243, 91, "同图比对", "炉膛内壁中央，金属板上的人物和两侧斜向纹理"),
    ]),
    158648591: ("2025-01-10", "Tangopaso", "Public domain", 500, 667, [
        ("OA 6528", 257, 266, "近照题名", "人物举起的右臂和蛇形身躯，下方为石面，身后有挂毯图案"),
    ]),
    158517347: ("2025-01-10", "Tangopaso", "Public domain", 500, 375, [
        ("OA 10454", 230, 180, "近照题名", "蓝墙前斗柜，下屉两组卷叶，中线铜饰跨过抽屉分缝"),
    ]),
    158587611: ("2025-01-10", "Tangopaso", "Public domain", 500, 667, [
        ("OA 10537", 234, 283, "近照题名", "时钟人物、圆形表盘及镂空托架，背景为深蓝色墙面"),
    ]),
}


def table(name):
    with (root / name).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def project(corners, span, rise):
    # Solve the eight equations u=(ax+by+c)/(gx+hy+1), v=(dx+ey+f)/(gx+hy+1).
    matrix = []
    for (x, y), (u, v) in zip(corners, [(0, rise), (span, rise), (span, 0), (0, 0)]):
        matrix.append([x, y, 1, 0, 0, 0, -x*u, -y*u, u])
        matrix.append([0, 0, 0, x, y, 1, -x*v, -y*v, v])
    for i in range(8):
        j = max(range(i, 8), key=lambda k: abs(matrix[k][i]))
        matrix[i], matrix[j] = matrix[j], matrix[i]
        pivot = matrix[i][i]
        assert abs(pivot) > 1e-9
        matrix[i] = [t/pivot for t in matrix[i]]
        for k, row in enumerate(matrix):
            if i != k:
                matrix[k] = [a - row[i]*b for a, b in zip(row, matrix[i])]
    a, b, c, d, e, f, g, h = (row[-1] for row in matrix)
    return lambda x, y: ((a*x + b*y + c)/(g*x+h*y+1), (d*x + e*y + f)/(g*x+h*y+1))


def export(name, rows, write):
    buf = io.StringIO(newline='')
    csv.writer(buf).writerows(rows)
    payload = buf.getvalue().encode('utf-8-sig')
    target = root / name
    if write:
        target.write_bytes(payload)
    assert target.read_bytes() == payload, name


def check(folder, write):
    audit = {r['馆藏号']: r for r in table('604-audit.csv')}
    assert len(audit) == 27 and all(r['复核位置'] == 'non exposé' for r in audit.values())
    points = [['日期','实景','摄影','许可','像素','中心像素','百分比','馆藏号','ARK','辨认依据','局部特征','馆方档案','取样图SHA256']]
    stored = {} if write else {r['实景']:r['取样图SHA256'] for r in table('604-angles.csv')}
    if folder:
        from PIL import Image
    for key, (date, photographer, licence, w, h, marks) in views.items():
        url = f'https://commons.wikimedia.org/?curid={key}'
        if folder:
            image = folder / f'{key}.jpg'
            with Image.open(image) as im:
                assert im.size == (w, h), (key, im.size)
                im.verify()
            digest = hashlib.sha256(image.read_bytes()).hexdigest()
        else:
            digest = stored[url]
        assert re.fullmatch('[0-9a-f]{64}', digest)
        for number, x, y, status, detail in marks:
            assert 0 < x < w and 0 < y < h
            refs = [audit[a] for a in number.split(' | ')]
            points.append([date, url, photographer, licence, f'{w} × {h}', f'{x},{y}',
                           f'{100*x/w:.2f},{100*y/h:.2f}', number,
                           ' | '.join(t['ARK'] for t in refs), status, detail,
                           ' | '.join(t['馆方档案'] for t in refs), digest])
    export('604-angles.csv', points, write)
    # The doorway and tapestry are coplanar. Furniture is in front of both.
    dims = audit['OAR 67']['尺寸']
    value = lambda label: float(re.search(label+r' ([\d,]+) cm', dims)[1].replace(',', '.'))/100
    w, h = value('Longueur'), value('Hauteur')
    corners = [(228, 21), (864, 238), (855, 613), (221, 660)]
    leg = [(930, 431), (1014, 444), (1018, 206)]
    rows = [['红墙测项','参考照片','取样像素','估计米','说明']]
    for name, span, rise in [('登记外幅', w, h), ('另一组读数', 7.055, 4.20)]:
        assert str(span*100).replace('.', ',').split(',')[0] in dims
        to = project(corners, span, rise)
        l, r, rim = [to(*p) for p in leg]
        assert abs(l[1]-r[1]) < .06 and 1.9 < r[0]-l[0] < 2.3
        for what, estimate, sample, note in [
            ('门框外沿投影宽', r[0]-l[0], leg[:2], '门框上缘两端，非通行净宽'),
            ('挂毯右缘至近门框', l[0]-span, [leg[0]], '按挂毯右侧竖边外推'),
            ('门框上缘高于毯底', (l[1]+r[1])/2, leg[:2], '不是门高'),
            ('墙顶线高于毯底', rim[1], [leg[-1]], '转角处金色檐口下缘，并非层高'),
        ]:
            rows.append([name+' · '+what, '78729251', str(sample), f'{estimate:.3f}', note])
    export('604-wall.csv', rows, write)
    print(len(points)-1, 'observations,', len(views), 'dated photographs and', len(rows)-1, 'wall checks')


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--photos', type=Path)
    parser.add_argument('--write', action='store_true')
    opts = parser.parse_args()
    if opts.write and not opts.photos:
        parser.error('supply the six photographs for a new register')
    check(opts.photos, opts.write)


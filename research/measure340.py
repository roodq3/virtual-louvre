"""Locate candidate objects in Louvre views AD100459 and AD100457 (2200 × 1642).

Usage: python research/measure340.py public/rooms/aigai340.jpg AD100457.jpg
Pixel positions are in the uncropped image. Only complete silhouettes are
used for individual scale estimates. The krater is measured horizontally.
"""
from collections import Counter
import csv
from hashlib import sha256
from pathlib import Path
import sys

root = Path(__file__).parent
photos = {
    'AD100459': '117787146c090f3893902928705afee602393a03310af60b361d3bd77923614b',
    'AD100457': '000cd5430cf39ef97bec9822e6e6e7bc53e57d89652f3f5cbcbf2777f5c3d6c9',
}
assert len(sys.argv) == 3
for path, digest in zip(sys.argv[1:], photos.values()):
    assert sha256(Path(path).read_bytes()).hexdigest() == digest, path
with (root / '340-audit.csv').open(encoding='utf-8-sig') as f:
    rows = {r['ARK']: r for r in csv.DictReader(f)}
assert len(rows) == 46
assert Counter(r['复核分类'] for r in rows.values()) == {'同厅': 33, '馆方链接返回 HTTP 404': 13}
assert sum(int(r['2025年馆图数']) for r in rows.values()) == 144
assert sum(int(r['复核馆图数'] or 0) for r in rows.values()) == 118

# Catalogue, point on an unobstructed region, optional endpoints, feature.
# Facing south, the east end is on the left. Do not infer a centre for the clipped head.
front = [
    (277030, 13, 802, None, '东端头像', '最左边仅露出半边脸。头巾垂下，邻近另一尊头像。'),
    (277031, 143, 801, (761, 845), '东端头像', '额头分缝，发辫外翻，头朝右下方，断颈斜向切入。'),
    (276612, 382, 792, (639, 977), '南墙大像', '双臂折断，腰间斜褶与右下断缝相接。'),
    (276725, 657, 951, (863, 1027), '碑群前排东端', '三角楣，中间长衣女子，右侧侍者面向左。'),
    (277020, 789, 940, None, '碑群前排第二', '主像右下有矮小人物。上部被圆器遮挡。'),
    (276707, 921, 698, (626, 1222), '中央圆器', '腹部骑手浮雕，骑手带上下有舌形纹。横量最宽处。'),
]
neighbor = [
    (277031, 1470, 851, None, '东端头像', '紧邻立像，脸向右，后部被墙柱挡住。'),
    (276612, 1520, 852, (766, 942), '南墙大像', '腰间斜褶，右下角断缝与近照一致。'),
    (276725, 1588, 926, None, '碑群前排东端', '有斜脊和顶饰，左下被立像底座挡住。'),
    (276677, 1625, 843, None, '碑群后排东侧', '顶部山花，右上花冠、斜向棕枝与下部横槛，右下遮挡。'),
    (276078, 1657, 834, None, '碑群后排西侧', '平顶，宴饮小龛在上半部，下部留出成片铭文区。'),
    (277020, 1647, 917, (856, 968), '碑群前排第二', '较高的碑，厚横檐下有长衣女子和两名侍女，基部有多层横带。'),
    (277021, 1678, 921, (881, 968), '碑群前排第三', '较窄，山花下的浅龛里有一坐一立的二人，龛下有素面。'),
    (277108, 1709, 911, (859, 962), '碑群前排西端', '上部人物相对，下方另有独立小龛。与邻碑高差吻合。'),
    (276707, 2028, 818, (1903, 2153), '中央圆器', '骑手带及底部瓣纹可辨。横量最宽处。'),
]
assert len(set(k[0] for k in front + neighbor)) == 10
out = root / '340-sightings.csv'
with out.open('w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f)
    w.writerow('ARK 馆藏号 候选位置 横像素 纵像素 尺度 起像素 止像素 厘米 每米像素估计 识别线索 馆方条目 参照实景'.split())
    for photo, marks in zip(photos, (front, neighbor)):
        for key, x, y, span, bay, feature in marks:
            a = 'cl010' + str(key)
            r = rows[a]
            assert r['复核分类'] == '同厅' and 0 < x < 2200 and 0 < y < 1642
            diameter = key == 276707
            if diameter:
                assert 'Diamètre 167 cm' in r['尺寸']
            if span:
                cm = 167.0 if diameter else float(r['高度cm'])
                metric = '直径' if diameter else '高度'
                measure = [metric, *span, cm, round(100 * (span[1] - span[0]) / cm, 2)]
            else:
                measure = ['局部', '', '', '', '']
            w.writerow([a, r['馆藏号'], bay, x, y, *measure, feature, r['馆藏档案'],
                        'https://collections.louvre.fr/media/room_image/' + photo + '.jpg'])
print('340 checked, 46 historical records, 33 reconfirmed, 10 candidates in 15 observations.')

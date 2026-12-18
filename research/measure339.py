"""Check positions and a local scale conflict in the Louvre photo AD100457.
Run with python research/measure339.py from the project root.
Only the anchor objects have individually usable silhouette measurements.
"""
import csv
from collections import Counter
from hashlib import sha256
from math import atan, cos, sin, hypot
from pathlib import Path
from statistics import median

root = Path(__file__).parent
photo = root.parent / 'public/rooms/pergamon339.jpg'
assert sha256(photo.read_bytes()).hexdigest() == '000cd5430cf39ef97bec9822e6e6e7bc53e57d89652f3f5cbcbf2777f5c3d6c9'
with (root / '339-audit.csv').open(encoding='utf-8-sig') as stream:
    items = {r['ARK']: r for r in csv.DictReader(stream)}
assert len(items) == 72
assert Counter(r['复核分类'] for r in items.values()) == {'同厅':57, '未展出':1, '馆方链接返回 HTTP 404':14}
assert sum(int(r['2025年馆图数']) for r in items.values()) == 252
assert sum(int(r['复核馆图数'] or r['2025年馆图数']) for r in items.values()) == 263
assert items['cl010267193']['复核位置'] == 'non exposé'
# x,y of pin, vertical measurements (upper and lower ends of each feature)
# and an identifying detail. Coordinates in the 2200 x 1642 original.
anchors = [
    ('cl010276244', '中央祭坛', 997, 1179, 1053, 1301,
     '上部有双层圆檐，牛头骨之间挂着弧形花环。按靠近相机的一边量高度，排除底座。'),
    ('cl010277168', '左侧第 1 柜', 191, 835, 797, 880,
     '单独陈列的卷发头像，面部微仰，颈部下方有独立的小支架。'),
    ('cl010277275', '左侧宽柜下层', 396, 950, 879, 1031,
     '残像身前有斜边，腿侧留有三角形断口和树干状支撑，左下缘被柜框遮挡。'),
    ('cl010276983', '右侧第 3 柜上层左端', 1038, 824, 806, 844,
     '头戴束带，下方颈肩逐渐展宽，与相邻长颈头像分开。脸部像素很少，待复核。'),
]
rows = []
for ark, where, x, y, top, bottom, clue in anchors:
    r = items[ark]
    assert r['复核分类'] == '同厅' and top < y < bottom
    cm = float(r['高度cm'])
    rows.append([ark,r['馆藏号'],where,x,y,top,bottom,cm,round((bottom-top)*100/cm,2),
                 clue,r['馆藏档案'],r['馆方主图'],'https://collections.louvre.fr/media/room_image/AD100457.jpg'])
with (root / '339-sightings.csv').open('w', encoding='utf-8-sig', newline='') as stream:
    out = csv.writer(stream)
    out.writerow('ARK 馆藏号 候选位置 横像素 纵像素 上缘 下缘 高度厘米 每米像素估计 识别线索 馆藏档案 参照馆图 参照实景'.split())
    out.writerows(rows)
assert 'Diamètre 60 cm' in items[anchors[0][0]]['尺寸']
with (root / '340-audit.csv').open(encoding='utf-8-sig') as stream:
    vessel = next(r for r in csv.DictReader(stream) if r['ARK']=='cl010276707')
assert 'Diamètre 167 cm' in vessel['尺寸']
print('LL 93 frontal height and diameter scales (px/m):',rows[0][8],round(214/.6,2))
print('Approximate plinth H (m):', round((1403-1301)/rows[0][8],2))
# Perpendicular line families on the floor. An assumption of no roll, no
# lens distortion and the principal point near image centre is only a test.
ew = [(1464,1023,1746,987),(350,1186,620,1152),(1565,1071,1816,1026),
      (1459,1060,1696,1023),(1463,1056,1687,1022)]
ns = [(1465,1081,2153,1150),(1184,1300,1471,1364),(1628,1100,1874,1125),
      (1773,1139,1998,1163),(1085,1104,1284,1131),(1195,1125,1370,1150)]
def gap(horizon, cx):
    def vanish(lines):
        return median(x + (horizon-y)*(u-x)/(v-y) for x,y,u,v in lines)
    f = ((vanish(ew)-cx)*(cx-vanish(ns)))**.5
    def centre(left, right, diameter):
        a,b = (atan((u-cx)/f) for u in (left,right))
        distance = diameter*.5 / sin((b-a)*.5)
        return distance*sin((a+b)*.5),distance*cos((a+b)*.5)
    x,z = centre(889,1103,.60)
    u,v = centre(1903,2153,1.67)
    return f,hypot(x-u,z-v)
for h in [830,850,870]:
    f,d = gap(h,1100)
    print('Horizon',h,'f (px)',round(f),'axis separation (m)',round(d,2))
print('SVG centre spacing at the global scale (m)',round((806.1-793.2)*.65,3))

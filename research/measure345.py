"""Relative survey of AD100424, dated 6 July 2010, for the Sully wing.

Use only museum dimensions and frontal photographic landmarks. These are
not absolute building coordinates. No evidence for individual vitrine slots.
"""
import csv
from hashlib import sha256
from pathlib import Path
from statistics import median
from collections import Counter

root = Path(__file__).parent
assert sha256((root / 'AD100424.jpg').read_bytes()).hexdigest() == '5e246d3605f6a83349ebf07ba3e935049f07b5f57cce6a1110a6ba5c9274e738'
with (root / '345-audit.csv').open(encoding='utf-8-sig') as f:
    audit = {r['ARK']: r for r in csv.DictReader(f)}
assert Counter(r['复核分类'] for r in audit.values()) == {'同厅':18,'馆外地点':2}
assert sum(int(r['复核馆图数']) for r in audit.values()) == 99
# Long straight edges on the left and right moulding and along both floor borders.
axis = 1100
lines = [(127,395,321,510), (1896,541,2087,439), (2083,428,1896,530),
         (2097,461,1929,546), (253,1173,97,1210), (1931,489,2081,403),
         (481,1146,338,1186), (679,1247,795,1169), (2073,1211,1972,1186),
         (1944,1214,1848,1187), (1847,1157,1938,1179), (1443,1194,1525,1245),
         (1551,1260,1634,1312), (583,1311,646,1269)]
horizon = median(y+(axis-x)*(v-y)/(u-x) for x,y,u,v in lines)
# Phase One P30, EXIF 35 mm. Assume full 44.2 mm sensor width, no crop.
f = 2200*35/44.2
print('horizon and effective focal length', round(horizon,2), round(f,2))
points = [
  ('cl010277627',1100,718,1046,'中央','LL 299，束发、断臂、髋部的披衣和突起的左膝。'),
  ('cl010278264',631,860,943,'左侧壁龛','MNC 926，躯干左侧有折臂，另一只手拢住垂在腰下的带穗披衣。'),
  ('cl010279152',1580,847,946,'右侧壁龛','MR 235，头与半边胸像相连，左肩下方为斜断面。'),
  ('cl010276851',291,932,974,'左侧展台后排','MND 175，头纱垂至颈后，侧面向画面右方。头像较小，辨认待复核。'),
  ('cl010278265',281,1006,1098,'左侧展台前排','Ma 4715，搭在腰部的前臂与边缘的垂直披褶。左侧被墙墩遮挡，暂定。'),
]
scales = {}
with (root / '345-sightings.csv').open('w', encoding='utf-8-sig', newline='') as out:
    writer = csv.writer(out)
    writer.writerow('ARK 馆藏号 部位 横像素 顶像素 底像素 馆方高度厘米 每米像素 相对中轴向右米 轴向距相机米 辨认细节 馆藏 实景'.split())
    for a,x,y,v,location,detail in points:
        d = audit[a]
        assert d['复核分类'] == '同厅'
        k = (v-y)*100/float(d['高度cm'])
        scales[a] = k
        writer.writerow([a, d['馆藏号'].split(' | ')[0], location, x,y,v,d['高度cm'],
                         round(k,2),round((x-axis)/k,3),round(f/k,3),detail,d['馆藏档案'],
                         'https://collections.louvre.fr/media/room_image/AD100424.jpg'])
# Front lip and toe of central plinth, centred floor tessera, and rail posts.
kV, kL, kR, kHead, kTorso = scales.values()
rear = (kL+kR)/2
print('Niche spacing, Venus to niche plane',round(949/rear,2),round(f/rear-f/kV,2))
# Infer camera height from approximately 45 cm between statue centre and plinth face.
height = (1210-horizon)*(1/kV-.45/f)
scaleAt = lambda y: (y-horizon)/height
print('camera height, plinth width and height',
      round(height,2),round(151/scaleAt(1210),2),round(164/scaleAt(1210),2))
print('rail width, depth and height',
      round(613/scaleAt(1253),2), round(f/scaleAt(1165)-f/scaleAt(1253),2),
      round(95/scaleAt(1253),2))
print('stone inset width, left and right niche widths',
      round(1048/scaleAt(1314),2), round(115/rear,2), round(116/rear,2))

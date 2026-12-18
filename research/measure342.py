"""Check five tentative placements against the cabinet in Louvre AD100466.
Use "python research/measure342.py public/rooms/monuments342.jpg".
The photo, catalogue and audit rows remain unchanged.
"""
from pathlib import Path
from statistics import median
import csv
import hashlib
import sys

ref = Path(__file__).resolve().parent
if len(sys.argv) > 1:
    digest = hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()
    if digest != '1fda951a2b707546b8c03759469cfebbf5f196bd36337a36658d20bc862b3c66':
        raise ValueError('Use the 2200 × 1652 installation photograph AD100466')
with (ref / '342-audit.csv').open(encoding='utf-8-sig') as source:
    records = {r['ARK']: r for r in csv.DictReader(source)}

# Observations on the original plate in pixels. Upper shelf behind glass.
seen = [
    ('cl010274589', '上左', 165, 837, 903, '高弧双耳、深腹及杯足，玻璃高光遮住部分左耳。'),
    ('cl010280996', '上右', 346, 864, 906, '浅色深杯，细柄横向外展。右把与石材底纹重合。'),
    ('cl010255522', '下左', 149, 978, 1160, '正面女首、放射状冠和上方立像。柜框遮住左缘。'),
    ('cl010266068', '下右前', 310, 968, 1146, '近侧无臂立像，下摆正面中间有缺口，右肩有孔。'),
    ('cl010266067', '下右后', 346, 966, 1135, '后排立像左臂向胸前弯曲，裙摆下缘较高。'),
]
cabinet = {a for a, r in records.items() if r['复核位置'].endswith('Vitrine 4')}
assert cabinet == {a for a, *_ in seen}
rows = []
for a, where, x, top, foot, note in seen:
    r = records[a]
    height = float(r['高度cm']) / 100
    scale = (foot - top) / height
    rows.append([a, r['馆藏号'], where, x, round((top + foot) / 2), top, foot,
                 round(scale, 2), note, r['馆藏档案'],
                 'https://collections.louvre.fr/media/room_image/AD100466.jpg'])
mid = median(r[7] for r in rows)
assert all(abs(r[7] / mid - 1) < .14 for r in rows)
with (ref / '342-cabinet4.csv').open('w', encoding='utf-8-sig', newline='') as target:
    out = csv.writer(target)
    out.writerow(['ARK', '馆藏号', '柜内候选', '横像素', '纵像素', '顶像素', '底像素',
                  '每米像素估计', '可辨特征', '馆方条目', '现场照片'])
    out.writerows(rows)
print('Median projected scale', mid, 'px/m')

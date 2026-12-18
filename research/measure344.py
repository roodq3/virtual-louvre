"""Project the near Athena display in the Louvre's 2016 photograph MO161384.

The result is a relative survey for maintenance. No plan origin is assumed.
Run with python research/measure344.py from the project root.
"""
import csv
from collections import Counter
from hashlib import sha256
from pathlib import Path
from statistics import linear_regression, median

root = Path(__file__).parent
plate = root / 'MO161384.jpg'
assert sha256(plate.read_bytes()).hexdigest() == 'a1d4f1fbfbbfdff82d008d6e1b4197891c0c4e475b85fc3fa26b47fd638db9ac'
with (root / '344-audit.csv').open(encoding='utf-8-sig') as stream:
    rows = {r['ARK']: r for r in csv.DictReader(stream)}
assert len(rows) == 48
assert Counter(r['复核分类'] for r in rows.values()) == {'同厅': 37, '馆外地点': 6, '未展出': 5}
assert all(r['2025年馆图数'] == r['复核馆图数'] for r in rows.values())
assert sum(int(r['复核馆图数']) for r in rows.values()) == 438

# Midpoints of the eight pairs of spotlights on each lighting track,
# read on the original 2200 by 1467 photograph. The photograph is level
# to a first approximation. Do not use the centre of a cropped derivative.
left = [(640, 40), (683, 116), (719, 178), (749, 229),
        (775, 270), (797, 306), (815, 336), (832, 364)]
right = [(1531, 51), (1481, 127), (1446, 188), (1414, 236),
         (1386, 276), (1366, 312), (1346, 342), (1327, 370)]
m, c = linear_regression(*zip(*left))
n, d = linear_regression(*zip(*right))
horizontal = (d-c) / (m-n)
horizon = m * horizontal + c
f = 35 * 2200 / 36  # Canon EOS 5D Mark II, 35 mm, assume no horizontal crop
assert 1060 < horizontal < 1090 and 750 < horizon < 790
print('Vanishing point in original pixels', round(horizontal, 2), round(horizon, 2))

# Inventory, pin, top and bottom excluding the modern plinth. The
# survey uses the body centre, not the leading edge of a protruding hand.
anchors = [
    ('cl010276164', 'MR 200', 647, 868, 680, 1088, '左侧无首立像，短披褶，右臂缺失，身侧留有衣褶。'),
    ('cl010276836', 'MNC 2332', 844, 747, 703, 806, '中央偏左，戴盔的头像立于细长方柱上，头顶破损。'),
    ('cl010279208', 'MR 285', 1080, 727, 511, 1065, '正面戴盔立像，胸前项链、戈耳工头像和蛇形腰带清晰可辨。'),
    ('cl010279143', 'MNB 2031', 1463, 856, 690, 1097, '右侧小立像，残腕，肩侧卷曲的衣缘，顶端残盔。'),
    ('cl010277033', 'MR 282', 1434, 645, 519, 1044, '右后方大立像，盔饰高耸，一手斜向下伸，长衣垂于背后。'),
    ('cl010276847', 'MND 990', 1677, 753, 578, 925, '右墙独立展台，缺头及双臂，斜披神盾衣，长衣褶垂至脚背。'),
]

readings = []
with (root / '344-sightings.csv').open('w', encoding='utf-8-sig', newline='') as out:
    writer = csv.writer(out)
    writer.writerow('ARK 馆藏号 横像素 纵像素 顶像素 底像素 实物高厘米 每米像素 相对中轴向右米 轴向距相机米 辨认细节 档案 实景'.split())
    for ark, inv, x, y, top, bottom, notes in anchors:
        record = rows[ark]
        assert record['馆藏号'].split(' | ')[0] == inv
        assert record['复核分类'] == '同厅'
        assert record['复核位置'].endswith('Hors vitrine' if inv == 'MND 990' else 'Podium 1')
        height = float(record['高度cm'])
        assert 0 <= top < y < bottom < 1467 and 0 <= x < 2200
        ppm = (bottom-top) * 100 / height
        offset = (x-horizontal) / ppm
        depth = f / ppm
        readings.append((inv, offset, depth, (bottom-horizon)/ppm))
        writer.writerow([ark, inv, x, y, top, bottom, height, round(ppm, 2), round(offset, 3),
                         round(depth, 3), notes, record['馆藏档案'],
                         'https://collections.louvre.fr/media/room_image/MO161384.jpg'])
        print(inv, 'lateral, depth in m', round(offset, 2), round(depth, 2))

# Four standing figures give independent estimates of the common podium.
# The small head and the separately displayed Ingres are not on this plane.
level = [readings[i][3] for i in (0, 2, 3, 4)]
assert max(level)-min(level) < .09
assert readings[3][2] < readings[4][2] and readings[5][1] > 4
print('Eye to standing surface in m', round(median(level), 2), 'spread', round(max(level)-min(level), 2))

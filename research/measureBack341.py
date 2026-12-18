"""Check five additional object sightings in two Louvre installation photographs.

Usage: python research/measureBack341.py MO161378.jpg AD100459.jpg
Coordinates are measured from the top left of the original, in pixels.
"""
from pathlib import Path
import csv
import hashlib
import sys

folder = Path(__file__).parent
with (folder / '341-audit.csv').open(encoding='utf-8-sig') as f:
    rows = {r['ARK']: r for r in csv.DictReader(f)}
plates = {
    'MO161378': '82ad8c47e2a79f79f5d49e18e71f70b71efeefb53a5454729f00178bdf0cfe7a',
    'AD100459': '117787146c090f3893902928705afee602393a03310af60b361d3bd77923614b',
}
assert len(sys.argv) == 3
for path, digest in zip(sys.argv[1:], plates.values()):
    assert hashlib.sha256(Path(path).read_bytes()).hexdigest() == digest
# East-facing MO161378, then west-facing AD100459, photographed one gallery away.
entries = [
    (258161, 845, 784, 815, '第 1 柜上层', '小型青铜头像面朝左。第 1 柜记录与头像尺寸均吻合。'),
    (253942, 2091, 916, 952, '第 4 柜下层靠北', '青铜圆腹，矮圈口、两侧耳根及小足。Br 4665.2 的整器照片也显示这件铜器。'),
    (279113, 1862, 805, 930, '南侧西段靠西', '三角山花，宽矩形浅龛内有斜倚的人物及立像。'),
    (279119, 1839, 832, 935, '南侧西段靠东', '三角山花，狭长碑面及小方龛，身后为宽碑。'),
    (279133, 1848, 897, 935, '南侧西段前排', '近方形骑士浮雕，遮住窄碑右下角，照片可辨轮廓。'),
]
with (folder / '341-back.csv').open('w', encoding='utf-8-sig', newline='') as f:
    out = csv.writer(f)
    out.writerow('ARK 馆藏号 候选位置 横像素 纵像素 顶像素 底像素 厘米高 每米像素估计 识别线索 馆方条目 参照实景'.split())
    for k, u, t, b, place, note in entries:
        a = 'cl010' + str(k)
        row = rows[a]
        assert row['复核分类'] == '同厅'
        h = float(row['高度cm'])
        s = round((b - t) * 100 / h, 2)
        plate = 'MO161378' if k == 258161 else 'AD100459'
        print(a, place, s)
        out.writerow([a, row['馆藏号'], place, u, (t+b)//2, t, b, h, s, note, row['馆藏档案'], 'https://collections.louvre.fr/media/room_image/' + plate + '.jpg'])

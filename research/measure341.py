"""Study marks for MO161378 at 2200 × 1467. Run with the full installation photo as argument.
Only exhibition details identifiable on this photograph are recorded.
"""
import sys, hashlib, csv
from pathlib import Path

audit = Path(__file__).with_name('341-audit.csv')
with audit.open(encoding='utf-8-sig') as f:
    rows = {r['ARK']: r for r in csv.DictReader(f)}
assert len(rows) == 98
assert hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest() == '82ad8c47e2a79f79f5d49e18e71f70b71efeefb53a5454729f00178bdf0cfe7a'
# Position in the image. Heights may be clipped or seen from an angle.
observations = [
    (279019, 125, 506, 601, '北侧近处', '无涡卷的宽檐柱头，与后排柱头高度接近，下有独立黑支架。'),
    (250665, 302, 546, 679, '北侧上方', '两侧涡卷，截断的中央凸部，左侧被近处柱头遮挡。'),
    (250667, 277, 861, 1025, '北侧下方', '上承柱头的下段，外凸竖槽和下方两道线脚，左半遮挡。'),
    (267649, 1254, 621, 694, '中央上层左', '下部中央缺口，左右下角相对完整，叶尖略偏右。与组合照中左件相符。'),
    (267650, 1351, 624, 696, '中央上层右', '下缘较平，左右下角受损。与组合照中右件相符。'),
    (275532, 1218, 802, 859, '中央下层左', '多层弧面断口，左端下折，底端圆凸。'),
    (275536, 1315, 765, 802, '中央下层中', '涡卷靠左，上缘向右拉长，右下缺失。'),
    (275525, 1406, 762, 859, '中央下层右', '高立黑架上的带槽附柱，檐口中部有斜向断面。'),
    (250183, 1782, 787, 946, '南侧最东', '卧犬头部向左，床围有横梁和立柱。'),
    (279018, 1890, 523, 981, '南侧独扇门', '棱边和石铆钉带，门面下部有清晰圆形附饰残痕。'),
    (250662, 2017, 395, 1017, '南侧双扇门东', '中带以上有圆盘，右方被另一门扇略遮。'),
    (250660, 2103, 344, 1049, '南侧双扇门西', '中带以下有圆盘和中心孔，近侧完整可见。'),
    (277083, 1517, 730, 887, '东墙远处', '玻璃柜中的床形构件，有两道彩绘水平带，左段被挡。'),
]
with Path(__file__).with_name('341-sightings.csv').open('w', encoding='utf-8-sig', newline='') as f:
    out = csv.writer(f)
    out.writerow('ARK 馆藏号 候选位置 横像素 纵像素 顶像素 底像素 厘米高 每米像素估计 识别线索 馆方条目 参照实景'.split())
    for k, u, t, b, area, note in observations:
        a = 'cl010' + str(k)
        r = rows[a]
        assert r['复核分类'] == '同厅'
        h = float(r['高度cm'])
        scale = round((b - t) * 100 / h, 2)
        print(a, r['馆藏号'].split(' | ')[0], area, scale)
        out.writerow([a, r['馆藏号'], area, u, (t+b)//2, t, b, h, scale, note, r['馆藏档案'], 'https://collections.louvre.fr/media/room_image/MO161378.jpg'])

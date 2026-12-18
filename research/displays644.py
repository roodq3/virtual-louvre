"""Relative shelf order in CD150256 and the opposite 2018 doorway view.

Coordinates are read on the original JPEG after applying its EXIF orientation.
The files themselves are not changed. Horizontal order reverses between views.
"""
import argparse
import csv
import io
from pathlib import Path

HERE = Path(__file__).resolve().parent
WEST = 'https://collections.louvre.fr/media/room_image/CD150256.jpg'
EAST = 'https://commons.wikimedia.org/?curid=66237278'
# Source, reference size, candidate inventory, x, y, observation.
PLATES = [
    (WEST, 2200, 1468, [
        ('E 22752', 449, 842, '东长柜左端，浅色国王残躯，像高与邻物比例不合，待核'),
        ('E 24646', 514, 856, '东长柜左侧小型青绿色王名圈'),
        ('N 402', 713, 807, '东长柜中央，左上突出、右端圆弧的石门框残块'),
        ('E 10783', 919, 852, '东长柜右侧，支架上带有铭文的黑色背柱残件'),
        ('E 8061', 989, 828, '东长柜最右，红色小方座上的深色王头像'),
        ('E 10479', 588, 525, '西墙南侧高柜，金色人形面部在前方柜顶上方'),
    ]),
    (EAST, 2112, 2816, [
        ('E 10973', 372, 2009, '北侧窄柜左前，深色光头男子头像'),
        ('E 17379', 432, 1967, '北侧窄柜后排，最高的捧龛立像'),
        ('E 11075', 450, 1995, '北侧窄柜右前，捧龛半身像'),
        ('E 11152', 1009, 2024, '东长柜北端，从背面可见隼与斜伸的长尾'),
        ('N 402', 1224, 2029, '透过西长柜的玻璃可见石门框背面'),
        ('E 14218', 1224, 2123, '西长柜前排左侧，深色小架上的浅色胸像'),
        ('E 10957', 1407, 2113, '西长柜前排中央，深色斑状石材与三分式假发'),
        ('E 142', 1651, 2069, '西长柜前排右侧，浅色横座上的深色胸像'),
        ('E 4893', 1481, 2064, '西长柜后排偏右，浅色长裙女子立像，待核'),
    ]),
]


def build():
    with (HERE / '644-audit.csv').open(encoding='utf-8-sig', newline='') as f:
        records = list(csv.DictReader(f))
    out = io.StringIO(newline='')
    rows = csv.writer(out)
    rows.writerow(['ARK', '馆藏号', '参照图宽', '参照图高', '横像素', '纵像素', '依据',
                   '旧柜号', '复核柜号', '尺寸', '参考照片', '馆方档案'])
    observed = {}
    for link, width, height, items in PLATES:
        for inv, x, y, note in items:
            record, = [r for r in records if r['馆藏号'] == inv]
            assert 0 < x < width and 0 < y < height
            observed.setdefault(inv, set())
            assert link not in observed[inv]
            observed[inv].add(link)
            old, new = [record[col].split('Vitrine ')[1] for col in ('2025年6月位置', '复核位置')]
            if inv == 'E 10957':
                assert (old, new) == ('7', '8')
            else:
                assert old == new
            rows.writerow([record['ARK'], inv, width, height, x, y, note, old, new,
                           record['尺寸'], link, record['馆方档案']])
    assert len(observed) == 14 and observed['N 402'] == {WEST, EAST}
    return out.getvalue().encode('utf-8-sig')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true')
    path = HERE / '644-shelves.csv'
    data = build()
    if parser.parse_args().write:
        path.write_bytes(data)
    assert path.read_bytes() == data
    print('Two views, 15 observations, 14 candidates and one cabinet change.')


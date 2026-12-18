"""Photo measurements. Only confident matches have one location, in image space.
Run after ramesside.py --room 662. Nothing here generates gallery coordinates.
"""
import argparse
import csv
from pathlib import Path

from geometry662 import REGIONS

HERE = Path(__file__).resolve().parent
PHOTO = 'https://commons.wikimedia.org/?curid=51421718'
CEILING = 'https://collections.louvre.fr/media/room_image/OO120677.jpg'
# Points read from the part of the 2420 x 1603 view bounded by
# (221,587) + (1880,693), examined at 970 px wide. X grows rightward.
OBJECTS = [
    ('cl010258269', 19, 699, 191, '高', '铜座的大圆背与腰部收束，整座立于右侧高台'),
    ('cl010258242', 17, 302, 206, '较高', '上层板下悬挂的扁圆形水壶'),
    ('cl010258244', 17, 335, 263, '中', '边沿外张的束腰高足铜器，正面形状与档案图相符'),
    ('cl010258243', 17, 224, 161, '待定', '左上短托板的横带圆筒形容器，另有相似物'),
    ('cl010258243', 17, 397, 228, '待定', '较低处细架上的另一圆筒形容器，两个候选不能同时采用'),
]
FIELDS = ['ARK', '馆藏号', '来源', '图像横坐标百分比', '图像纵坐标百分比', '历史柜号',
          '匹配把握', '图像依据', '馆方档案']


def sighting(row, photo, x, y, cabinet, confidence, detail):
    assert row['2025年6月位置'] == row['复核位置']
    if cabinet:
        assert row['复核位置'].endswith('Vitrine ' + str(cabinet))
    assert 0 < x < 1 and 0 < y < 1
    return [row['ARK'], row['馆藏号'], photo, f'{100*x:.2f}', f'{100*y:.2f}',
            str(cabinet or ''), confidence, detail, row['馆方档案']]


def compare(write):
    with (HERE / '662-audit.csv').open(encoding='utf-8-sig', newline='') as f:
        audit = {r['ARK']: r for r in csv.DictReader(f)}
    positions = []
    for ark, (inv, width, height, (x, y, right, bottom)) in REGIONS.items():
        assert audit[ark]['馆藏号'] == inv
        positions.append(sighting(audit[ark], CEILING, (x+right)/1686, (y+bottom)/1092, None,
                                  '高', '画面轮廓、底色及馆藏图核对，方位仅限照片内'))
    for ark, cabinet, x, y, rating, desc in OBJECTS:
        u = (221 + x * 1880/970) / 2420
        v = (587 + y * 1880/970) / 1603
        positions.append(sighting(audit[ark], PHOTO, u, v, cabinet, rating, desc))
    path = HERE / '662-sightings.csv'
    if write:
        with path.open('w', encoding='utf-8-sig', newline='') as f:
            csv.writer(f).writerows([FIELDS, *positions])
    with path.open(encoding='utf-8-sig', newline='') as f:
        assert list(csv.reader(f)) == [FIELDS, *positions]
    print(len(positions), 'measurements for', len({r[0] for r in positions}), 'different records')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    compare(parser.parse_args().write)

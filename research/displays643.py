"""Check room 643 shelf observations against both museum location fields.

Each x,y pair is an approximate point on the object in a photograph.
It cannot be converted into a plan coordinate without camera calibration.
Run with --write to regenerate the separate research register.
"""
import csv
import io
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUTPUT = HERE / '643-shelves.csv'
# Commons page ID, reference width and height, label, vertical position.
# A question mark means that the case label cannot be read in this view.
PLATES = [
    (81202271, 860, 573, '3', [
        ('E 10586', 586, 365, '上层左侧高台', '男子立像，抬起一臂，另一臂残缺'),
        ('E 10943', 657, 425, '上层前排', '带底边的青绿色圆形坠饰'),
    ]),
    (81202271, 860, 573, '4', [
        ('E 25680', 317, 345, '上层后排', '横向石灰岩门楣，竖缝与浮雕构图'),
    ]),
    (81241843, 860, 570, '6', [
        ('E 25463', 94, 346, '左格左侧', '深色上部与浅色下半部，身前托物'),
        ('E 17186', 158, 309, '左格后排', '浅色立像，手扶肩侧长颈器'),
        ('E 11169', 188, 346, '左格中部', '绿色，头饰和怀抱婴儿的姿态'),
        ('E 11349', 572, 340, '右格前排', '蓝色，外撇口，深蓝花瓣'),
        ('E 22542', 648, 322, '右格后排', '浅黄绿色杯，竖长瓣纹'),
    ]),
    (78663732, 2816, 2112, '?', [
        ('N 500', 1138, 1367, '长柜左部', '从背面见铜像、窄裙与长方基座'),
        ('E 7692', 1263, 1348, '长柜右部', '白台，卷发、抬左臂，与馆照相反方向'),
        ('E 7693', 1339, 1367, '长柜右端', '较小的立像，邻近白台，姿态尚需近照'),
        ('E 25390', 2273, 1444, '近景长柜左部', '白方座，下部残石，双臂在腰前'),
        ('E 25459', 2515, 1381, '近景长柜中部', '白座上宽假发半身像，眼部及肩线'),
        ('E 14705', 2662, 1417, '近景长柜右部', '红色方座，躯干残块轮廓'),
    ]),
    (81083805, 366, 670, '9', [
        ('N 3662', 118, 179, '上格左上', '宽幅深色，多人物与上部文字'),
        ('N 3794', 229, 165, '上格右上', '右侧浅底树形，左侧红色日轮'),
        ('N 3795', 121, 275, '上格左下', '浅色底与下沿横带，最小一块'),
        ('E 5789', 206, 260, '上格右下', '深蓝色座椅，左侧日轮'),
    ]),
    (80888199, 447, 670, '10', [
        ('N 261', 151, 309, '上层左侧', '弧顶，中央细长立像与横向分区'),
        ('N 3787', 144, 576, '下层左格', '深色弧顶内浅色圆盘，长行铭文'),
        ('N 495', 319, 624, '下层右格', '宽幅石块，侧发辫与右侧铭文带'),
    ]),
    (81027419, 419, 670, '11', [
        ('N 3991', 66, 308, '上层第一', '坐姿哺乳者，座椅及长底座'),
        ('E 3915', 147, 301, '上层第二', '狮首长裙立像'),
        ('N 2541', 218, 304, '上层第三', '王像残躯，残臂及裙摆'),
        ('AF 6639', 266, 329, '上层第四', '细支架上的小型王头像'),
        ('E 33072', 332, 305, '上层第五', '顶端圆盘，下方弧形胸饰'),
        ('E 6209', 123, 533, '下层左格', '阿斯佩尔塔深色圆顶石碑'),
    ]),
    (81233527, 463, 670, '12', [
        ('E 3464', 159, 279, '上层左', '浅色并坐家庭群像'),
        ('E 11068', 276, 283, '上层中', '黑色小方座上仅存头部'),
        ('E 17234', 378, 294, '上层右', '浅色跪姿，膝前伸出的底座'),
        ('E 9333', 150, 536, '下层左格', '并坐，脚部与台座向前伸出'),
        ('N 90', 356, 544, '下层右格', '双人并立，有背板'),
    ]),
]


def register():
    with (HERE / '643-audit.csv').open(encoding='utf-8-sig', newline='') as f:
        rows = list(csv.DictReader(f))
    table = io.StringIO(newline='')
    writer = csv.writer(table)
    writer.writerow(['ARK', '馆藏号', '照片柜号', '档案柜号', '照片位置', '参照图宽',
                     '参照图高', '横像素', '纵像素', '特征', '核对状态', '照片来源', '馆方档案'])
    seen, withheld = set(), set()
    for plate, w, h, label, items in PLATES:
        for inv, x, y, position, note in items:
            assert 0 < x < w and 0 < y < h and inv not in seen
            seen.add(inv)
            r, = [p for p in rows if p['馆藏号'] == inv]
            location = r['复核位置']
            assert location == r['2025年6月位置'] and 'Salle 643' in location
            current = location.split(', Vitrine ')[1]
            if label == '?':
                status = '全景候选，柜标不可读'
            elif label != current:
                status = '柜号冲突，保留作历史参照'
                withheld.add(inv)
            else:
                status = '柜号相同，位置参照照片'
            writer.writerow([r['ARK'], inv, label, current, position, w, h, x, y, note,
                             status, 'https://commons.wikimedia.org/?curid=' + str(plate),
                             r['馆方档案']])
    assert withheld == {'N 3787', 'N 495', 'N 3991', 'E 3915'}
    print(len(seen), 'candidates,', len(withheld), 'case conflicts')
    return table.getvalue().encode('utf-8-sig')


if __name__ == '__main__':
    result = register()
    if '--write' in sys.argv:
        OUTPUT.write_bytes(result)
    assert OUTPUT.read_bytes() == result


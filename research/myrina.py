"""Verify the dated case observations for 646 against the inventory and room.
Positions are percentages in complete photographs. They are not metres.
Only the two named photographs define coordinates. No image licence is
implied for Louvre collection plates by a Commons licence on a room view.
"""
import csv
import gzip
import json
from collections import Counter
from pathlib import Path
from ramesside import MYRINA_PARTS, PUBLIC, HERE

# Inspection crops of the complete, upright Commons images scaled to the
# stated widths. X and Y denote an interior point of the visible silhouette.
SOURCES = {
    13: (37419338, 2012, 2250, 1490, 483, 398, 'SpirosK photography · CC BY-SA 2.0'),
    11: (78589581, 2019, 3300, 2475, 1132, 941, 'Tangopaso · Public domain'),
}
OBSERVED = [
    (13, '上', 283402, 'Myrina 375', 159, 365, '蹲姿、背部轮廓、前倾的头及屈膝'),
    (13, '上', 282129, 'Myr 26 bis', 354, 245, '右手举至肩侧，垂褶长衣，通高 42.5 厘米'),
    (13, '上', 282424, 'MNC 561', 684, 369, '头部缺失，高座，下垂的成束衣褶'),
    (13, '上', 274785, 'MNC 630', 883, 341, '背向人形壶，口沿、后柄及两侧花饰'),
    (13, '上', 280670, 'MNB 558', 1013, 317, '圆弧披巾斜裹双臂，一端垂在身侧'),
    (13, '下', 287839, 'Tarse 28', 132, 778, '单独架起的城墙冠胸像残件，深色方座'),
    (13, '下', 281991, 'Myrina 303', 448, 881, '圆底上俯卧的人物与岩石'),
    (13, '下', 280762, 'MNC 444', 596, 801, '立杆托起的残躯，缺头及双臂'),
    (13, '下', 282052, 'Myrina 247', 951, 792, '背部圆孔，身侧有垂布与双耳罐'),
    (13, '下', 259257, 'CA 1442', 1094, 856, '胡须、左肩披风与小黑托架'),
    (11, '上', 261567, 'CA 459', 103, 350, '倒立杂技人物，身体向上弯折'),
    (11, '上', 260260, 'CA 237', 306, 332, '短衣、横举双手、单腿支撑的舞者'),
    (11, '上', 264038, 'CA 90', 581, 314, '头侧高举圆鼓，衣摆翻起的立像'),
    (11, '上', 261751, 'CA 480', 734, 341, '裹身小舞者，位于高深色托座上'),
    (11, '中', 262663, 'CA 574', 604, 529, '坐在岩石上，膝前斜放弦乐器'),
    (11, '下', 282439, 'Myrina 63', 122, 725, '上下层叠人物，三脚桌与容器'),
    (11, '下', 266152, 'Cp 4439', 269, 741, '长底座上的队列与头顶器皿'),
    (11, '下', 279794, 'MN 648', 398, 739, '坐着的猴子怀抱竖琴，圆顶轮廓'),
    (11, '下', 287694, 'Tarse 108', 592, 678, '阶梯状排管，单独立于高支座上'),
]
BASE = 'https://commons.wikimedia.org/?curid='


def verify(write=False):
    with (HERE / '646-audit.csv').open(encoding='utf-8-sig', newline='') as f:
        rows = {r['ARK']: r for r in csv.DictReader(f)}
    assert len(rows) == 282
    statuses = Counter('一致' if r['2025年6月位置'] == r['复核位置'] else
                       r['复核位置'].split(' (')[0] for r in rows.values())
    assert statuses == {'一致':267, '独立档案未取得':6, 'non exposé':6, 'Arles':3}
    by_key = {}
    for a in list(MYRINA_PARTS) + list(set(MYRINA_PARTS.values())):
        with gzip.open(PUBLIC / 'catalog' / f'{a[:-3]}.json.gz') as f:
            by_key[a] = json.load(f)[a]
    for a, parent in MYRINA_PARTS.items():
        components = {v['value'] for v in by_key[a]['objectNumber']}
        assert len(components) == 2
        assert components <= {v['value'] for v in by_key[parent]['objectNumber']}
        assert rows[a]['2025年6月位置'] == rows[parent]['2025年6月位置']
        assert rows[a]['复核位置'] == '独立档案未取得' and not rows[a]['修订日']
        assert int(rows[parent]['复核图数']) and not by_key[a]['image']
        other = by_key[a]['relatedWork'][0]['objectUrl'].split('/')[-1]
        assert a != other and MYRINA_PARTS[other] == parent
    shelves = [['ARK','馆藏编号','中央柜','层','厅照','年份','原图横向百分比','原图纵向百分比',
                '对应特征','复核位置','厅照署名']]
    seen = set()
    for number, tier, suffix, inv, x, y, feature in OBSERVED:
        a = f'cl010{suffix}'
        assert a not in seen and rows[a]['馆藏号'] == inv
        assert rows[a]['2025年6月位置'].endswith(f'Vitrine {number} centrale')
        seen.add(a)
        pid, year, w, h, left, top, credit = SOURCES[number]
        u, v = (x+left)/w, (y+top)/h
        assert 0 < u < 1 and 0 < v < 1
        shelves.append([a, inv, str(number), tier, BASE+str(pid), str(year), f'{100*u:.2f}',
                        f'{100*v:.2f}', feature, rows[a]['复核位置'], credit])
    texts = json.loads((HERE / '646-readings.json').read_bytes())
    assert texts.keys() == seen | {'cl010061050', 'cl010061561'}
    assert all(len(note[k]) == 2 and all(note[k]) for note in texts.values()
               for k in ('title', 'description'))
    path = HERE / '646-shelves.csv'
    if write:
        with path.open('w', encoding='utf-8-sig', newline='') as f:
            csv.writer(f).writerows(shelves)
    with path.open(encoding='utf-8-sig', newline='') as f:
        assert list(csv.reader(f)) == shelves
    print('646.', len(seen), 'dated observations. Six component records in three pairs.')


if __name__ == '__main__':
    import sys
    verify('--write' in sys.argv)


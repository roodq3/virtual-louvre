"""2017 sight lines in gallery 647. Points are observations in the
photograph, independent of placement in the interactive gallery.
Run after the room audit. Use --write to refresh the observation table.
"""
import csv
from collections import Counter
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
PHOTO = 'https://commons.wikimedia.org/?curid=63158050'
CREDIT = 'Tangopaso · 2017-08-18 · Public domain'
# Origin and point in crops of the 2816 x 2112 original.
# left,top are defined on the 920 x 690 overview, the point in source pixels.
NORTH, SOUTH = (57, 251), (651, 247)
POINTS = [
    ('cl010255524', 'Cp 3811', NORTH, '上', 129, 195, '短颈上的小像、卷起的双侧构件及宽圆器腹'),
    ('cl010266714', 'Cp 5208', NORTH, '下', 126, 526, '浅色球腹正面的面具、翼形突起与红褐色圈足'),
    ('cl010266713', 'Cp 5207', NORTH, '下', 264, 468, '侧向的人面酒壶、弯柄、细高的足和上部站立的小像'),
    ('cl010259375', 'CA 1493', SOUTH, '上', 195, 218, '头上高耸的环柄、弯曲的手臂与短衣下分开的双腿'),
    ('cl010262933', 'CA 611', SOUTH, '上', 179, 334, '近柜端的蛋形小件，底部紧贴层板，浅色表面残留暗色斑点'),
    ('cl010259238', 'CA 1418', SOUTH, '下', 194, 539, '悬挂的长梭形器物，细颈、下端尖，长度约为蛋形器的两倍'),
]


def verify(write=False):
    with (HERE/'647-audit.csv').open(encoding='utf-8-sig', newline='') as f:
        records = {r['ARK']: r for r in csv.DictReader(f)}
    assert len(records) == 428
    assert sum(r['复核位置'] == r['2025年6月位置'] for r in records.values()) == 419
    assert sum(int(r['复核图数']) for r in records.values()) == 885
    groups = Counter(r['2025年6月位置'].split(', ')[-1] for r in records.values())
    assert groups['Vitrine 13 centrale'] == 17 and groups['Vitrine 11 centrale'] == 31
    rows = [['ARK','馆藏编号','柜号','方向','层','厅照','横向百分比','纵向百分比','特征','复核位置','署名']]
    for ark, inv, origin, level, x, y, detail in POINTS:
        case = 13 if origin == NORTH else 11
        r = records[ark]
        assert r['馆藏号'] == inv
        assert r['2025年6月位置'].endswith(f'Vitrine {case} centrale')
        assert (r['复核位置'] == 'non exposé') == (inv == 'Cp 5208')
        u = 100 * (round(origin[0]*2816/920) + x)/2816
        v = 100 * (round(origin[1]*2112/690) + y)/2112
        assert 0 < u < 100 and 0 < v < 100
        rows.append([ark,inv,str(case),'北' if origin == NORTH else '南',level,PHOTO,
                     f'{u:.2f}',f'{v:.2f}',detail,r['复核位置'],CREDIT])
    with (HERE/'647-readings.json').open(encoding='utf-8') as f:
        notes = json.load(f)
    assert set(notes) == {'cl010061335', 'cl010065700'} | {a[0] for a in POINTS}
    assert all(len(n[k]) == 2 and all(n[k]) for n in notes.values() for k in ['title','description'])
    path = HERE/'647-shelves.csv'
    if write:
        with path.open('w',encoding='utf-8-sig',newline='') as f:
            csv.writer(f).writerows(rows)
    with path.open(encoding='utf-8-sig',newline='') as f:
        assert list(csv.reader(f)) == rows
    print('647. Six photographic observations in two cases and eight bilingual texts checked.')


if __name__ == '__main__':
    verify('--write' in sys.argv)


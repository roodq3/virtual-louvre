"""Photographic observations in 648. These are independent of the 3D model.
Verify the room and image audits before using --write to refresh the CSV.
"""
import csv
from collections import Counter
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
PHOTO = 'https://commons.wikimedia.org/?curid=63070879'
CREDIT = 'Tangopaso · 2017-08-18 · Public domain'
# Original 2816 x 2112. Offsets relative to the centre crop [575,835,2190,1815].
POINTS = [
    ('cl010263020', 'CA 623', 20, '轴线偏南', '独立', 880, 563, '高', '牌上可读 20，钟形裙、独立悬垂的腿与细长颈部'),
    ('cl010258978', 'CA 352', 21, '西南', '上', 1307, 528, '高', '前后两头牛、平行的细腿、后端站立的农人和横向犁杆'),
    ('cl010258992', 'CA 804', 21, '西南', '下', 1419, 701, '高', '架在深色垫块上，长桌后并立的头部，端面有明显空洞'),
    ('cl010260664', 'CA 295', 25, '西北', '上', 162, 444, '中', '高举的两臂围绕头部，深色筒裙，与后方高像部分重叠'),
    ('cl010280696', 'MNB 585', 23, '轴线', '上', 777, 494, '中', '上排右端宽肩、弯曲的外轮廓和下垂披衣，柜号未能从厅照读出'),
]


def verify(write=False):
    with (HERE/'648-audit.csv').open(encoding='utf-8-sig', newline='') as f:
        records = {r['ARK']: r for r in csv.DictReader(f)}
    assert len(records) == 410
    changed = {k for k,r in records.items() if r['复核位置'] != r['2025年6月位置']}
    assert len(changed) == 16
    assert {a for a in changed if 'Salle 648 ' in records[a]['复核位置']} == {
        'cl010280624', 'cl010280627', 'cl010280700'}
    groups = Counter(r['2025年6月位置'].split(', ')[-1] for r in records.values())
    assert [groups[f'Vitrine {n} centrale'] for n in range(20,26)] == [1,14,26,6,20,30]
    assert sum(groups[f'Vitrine {n} murale'] for n in range(1,20)) == 311
    with (HERE/'648-images.csv').open(encoding='utf-8-sig', newline='') as f:
        images = list(csv.DictReader(f))
    assert len(images) == 1024
    missing = {a for a,r in records.items() if r['复核图数']=='0'}
    assert missing == {'cl010258978', 'cl010264056'}
    assert sum(r['ARK'] in missing and r['原署名'] != '' for r in images)==3
    rows = [['ARK','馆藏编号','柜号','方向','层','厅照','横向百分比','纵向百分比','把握','特征','复核位置','署名']]
    for ark, inv, case, direction, level, x, y, confidence, detail in POINTS:
        r = records[ark]
        assert r['馆藏号'] == inv and ark not in changed
        assert r['2025年6月位置'].endswith(f'Vitrine {case} centrale')
        u = 100 * (575 + x)/2816
        v = 100 * (835 + y)/2112
        assert 0 < u < 100 and 0 < v < 100
        rows.append([ark,inv,str(case),direction,level,PHOTO,f'{u:.2f}',f'{v:.2f}',confidence,
                     detail,r['复核位置'],CREDIT])
    with (HERE/'648-readings.json').open(encoding='utf-8') as f:
        notes = json.load(f)
    assert set(notes) == {'cl010060571', 'cl010065704'} | {a[0] for a in POINTS}
    assert all(len(n[k]) == 2 and all(n[k]) for n in notes.values() for k in ['title','description'])
    path = HERE/'648-shelves.csv'
    if write:
        with path.open('w',encoding='utf-8-sig',newline='') as f:
            csv.writer(f).writerows(rows)
    with path.open(encoding='utf-8-sig',newline='') as f:
        assert list(csv.reader(f)) == rows
    print('648. Five photographic observations and seven bilingual texts checked.')


if __name__ == '__main__':
    verify('--write' in sys.argv)

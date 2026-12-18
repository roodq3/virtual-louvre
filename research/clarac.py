"""Reconcile the 13 Clarac plates with the architectural decoration.
Indices are one-based catalogue image positions. Local x increases east,
local z increases south on the museum plan. Photographs are not surveys.
"""
from pathlib import Path
import argparse
import csv
import gzip
import json

HERE = Path(__file__).resolve().parent
ARCH = HERE.parent/'public'
PLATES = [
    ('cl010060466', 1, '天顶中心', '129166539', '画框下侧七城名对应东侧，画顶向西', '高'),
    ('cl010061350', 1, '东弧顶', '78589438', '七座城市拟人像，拱门上方，右端与南侧持弓小爱神相邻', '高'),
    ('cl010061350', 2, '南弧顶', '78589438', '阿佛洛狄忒、持弓的厄洛斯与缪斯', '高'),
    ('cl010061350', 3, '西弧顶', 'AE240777', '拱门上方，阿波罗居中，接纳两部史诗', '高'),
    ('cl010061350', 4, '北弧顶', '129166539', '克利俄、乌拉尼亚、萨福、谟涅摩绪涅与美惠三女神，依据题记及馆方文字', '高'),
    ('cl010065721', 1, '东墙北侧', '78589438', '馆方将奥德修斯启程列在东墙，照片仅见另一侧', '中'),
    ('cl010065721', 2, '东墙南侧', '78589438', '左侧戴盔男子俯身，右侧女子在祭坛上方伸出手臂', '高'),
    ('cl010065721', 3, '南墙东段', '78589438', '狄俄墨得斯在中央举盾，左侧两人倒地', '高'),
    ('cl010065721', 4, '南墙中央', 'AE240777', '琴与举臂女子，位于通往坎帕纳的门额上方', '高'),
    ('cl010065721', 5, '南墙西段', 'AE240777', '两人相拥，右侧围观者俯身', '高'),
    ('cl010065721', 6, '西墙南侧', 'AE240777', '站立战士伸出右手，忒提斯扶着盾牌', '高'),
    ('cl010065721', 7, '西墙北侧', 'AE240777', '忒提斯俯身安慰坐在右侧的阿喀琉斯', '高'),
    ('cl010065721', 8, '北墙中央', 'AE240777', '可见画框西端，按剩余场景和单幅比例推断', '中'),
]
HEADER = ['ARK', '馆方图序', '部位', '对照图', '依据', '把握']


def check(write=False):
    levels = json.loads((HERE.parent/'src/core/levels.json').read_bytes())
    z = next(z for z in levels['1']['zones'] if z['id'] == '291834')
    assert z['n'] == '649' and z['wing'] == 'Sully' and z['img'].endswith('AE240777.jpg')
    pts = list(zip(z['poly'][0][::2], z['poly'][0][1::2]))
    x0, z0 = pts[0]
    x1, z1 = pts[6]
    assert (x0, z0, x1, z1) == (753.1, 337.9, 763.9, 351.7)
    print('Width, depth (m)', round((x1-x0)*0.65, 3), round((z1-z0)*0.65, 3))
    for p in (pts[2], pts[3], pts[9], pts[8]):
        print('Jamb (m)', round((p[0]-x0)*0.65, 3), round((p[1]-z0)*0.65, 3))
    with (HERE/'649-images.csv').open(encoding='utf-8-sig') as file:
        lookup = {(r['ARK'], int(r['复核图序'])) for r in csv.DictReader(file)}
    assert lookup == {p[:2] for p in PLATES} and len(lookup) == len(PLATES) == 13
    for a in sorted({r[0] for r in PLATES}):
        with gzip.open(ARCH/'catalog'/(a[:-3]+'.json.gz')) as file:
            record = json.load(file)[a]
        assert record['currentLocation'] == 'Sully, [AGER] Salle 649 - Clarac'
        assert len(dict.fromkeys(r[1] for r in PLATES if r[0]==a)) == len(record['image'])
    path = HERE/'649-panels.csv'
    if write:
        with path.open('w', encoding='utf-8-sig', newline='') as file:
            w = csv.writer(file)
            w.writerow(HEADER)
            w.writerows(PLATES)
    with path.open(encoding='utf-8-sig') as file:
        assert list(csv.reader(file)) == [HEADER]+[list(map(str, row)) for row in PLATES]
    print('13 plates, including 2 provisional positions')


if __name__ == '__main__':
    args = argparse.ArgumentParser()
    args.add_argument('--write', action='store_true')
    check(args.parse_args().write)


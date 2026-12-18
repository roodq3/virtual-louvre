"""Review photo correspondences in Sully's decorative arts rooms.

Plain execution verifies the two exports against the dated CSVs and floor index.
Use --write after editing the readings. Points are in photographic space only.
"""
import argparse
from collections import Counter
import csv
import json
from pathlib import Path
import re
from urllib.parse import quote

HERE = Path(__file__).resolve().parent
LEVEL = json.loads((HERE.parent / 'src/core/levels.json').read_bytes())['1']['zones']
FRAMES = {605: (910, 607), 606: (1040, 564), 607: (1050, 531), 608: (1050, 717)}
STATUSES = ('位置原文一致', '同厅柜号调整', '部门标记变动', '未展出', '转往巴黎卡纳瓦莱博物馆')


def read(name):
    with (HERE / name).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def classify(number, r):
    a, b = r['2025年6月位置'], r['复核位置']
    assert f'Salle {number} ' in a
    if a == b:
        return STATUSES[0]
    if b == 'non exposé':
        return STATUSES[3]
    if b == 'Paris (France), Musée Carnavalet':
        return STATUSES[4]
    if a.replace('[OArt]', '[-/OArt]') == b:
        return STATUSES[2]
    pattern = r', Vitrine(?:-table)? [0-9]+(?: [AB])?$'
    assert re.search(pattern, a) and re.search(pattern, b)
    assert re.sub(pattern, '', a) == re.sub(pattern, '', b)
    return STATUSES[1]


# Image coordinates refer to recognisable parts of the objects. A pair
# is a single group with two points, never a left/right accession mapping.
SIGHTS = {
    605: [
        ('INV 20030', [(460, 76)], '玛丽·德·美第奇的凯旋', '天花中央，画左可见弧形柱廊与云层'),
        ('INV 4464 bis', [(60, 258)], '瓶花与果实', '左墙仅露出局部，右侧较暗，需与 INV 4464 复核'),
        ('OA 2611', [(218, 345)], '冬', '左侧壁龛，白色胡须与头巾。历史陈列'),
        ('OA 2610', [(700, 347)], '化身为巴克斯的秋', '右侧壁龛，葡萄冠与赭色衣褶。历史陈列'),
    ],
    606: [
        ('OA 10601', [(429, 109)], '八臂吊灯', '居中悬挂，铜球上方系蓝色吊带'),
        ('OA 11029', [(712, 241)], '壁钟', '三扇镜面中央。左侧壁炉上方的钟为镜中倒影'),
        ('OA 5088', [(713, 423)], '贝西托桌', '中央壁钟下方，曲腿在下部交汇'),
        ('OA 5451|OA 5452', [(590, 333), (885, 330)], '一对高柜', '钟的两侧。柜身与柜架是否一并计高仍需核对'),
        ('OA 12300', [(719, 56)], '护墙板', '镜面上方可见圆形纹饰与镀金线脚'),
        ('OA 12302', [(282, 85)], '壁炉镜', '弧顶和上沿雕饰'),
        ('OA 6745', [(454, 447)], '长方桌', '前景红棕色桌面，铜饰包边与弯腿'),
        ('OA 9489', [(376, 428)], '写字匣', '置于长方桌上'),
        ('V 4080', [(822, 473)], '小桌', '画面右下。扭曲足、横撑和蓝色瓷片'),
        ('OA 5027', [(505, 407)], '红底扶手椅', '长方桌后方，靠背上可见浅色大花纹'),
        ('OA 11807|OA 11808', [(134, 404), (403, 388)], '一对扶手椅', '壁炉两侧，右侧椅被屏风遮挡一部分'),
        ('OA 7311', [(319, 392)], '壁炉屏', '蓝色织物与金色边框'),
        ('OA 12241', [(286, 319)], '群像', '置于壁炉面中央，背后为镜面'),
        ('OA 11959|OA 11960', [(254, 339), (334, 339)], '一对盖罐', '壁炉群像左右。镜中另见两只罐的背面'),
        ('OA 5099', [(259, 465)], '壁炉薪架', '左件可见。右件受屏风遮挡'),
    ],
    607: [
        ('OAR 275', [(497, 39)], '十二灯吊灯', '仅下部垂饰入镜'),
        ('OA 12532', [(211, 53)], '壁炉镜', '左侧高镜。镜内人像画为对面墙的倒影'),
        ('SN 754', [(221, 291)], '大理石壁炉', '铜钟、瓷瓶下方的红褐色石面'),
        ('SN 914', [(204, 346)], '壁炉背板', '炉内圆框浮雕较暗，需用单件图对读'),
        ('OA 5489 1|OA 5489 2', [(173, 254), (257, 254)], '一对六角瓷瓶', '壁炉面两侧。不计镜中影像'),
        ('OA 6884', [(218, 260)], '座钟', '壁炉中央，顶部花瓶与铜饰'),
        ('OA 3889|OA 3890', [(114, 178), (295, 188)], '一对三枝壁灯', '壁炉镜两侧'),
        ('OA 12378 1|OA 12378 2', [(181, 382), (259, 373)], '一对薪架', '炉膛前两侧'),
        ('RF 2002 21', [(381, 228)], '垂钓', '壁炉右侧高墙板，人物靠水而坐'),
        ('OA 7339', [(497, 251)], '劫夺瑞亚·西尔维娅', '置于中央桌面，可见人物举起的手臂'),
        ('OA 5976', [(482, 428)], '雕花桌', '前景，中央横撑与人物雕饰'),
        ('RF 2002 24', [(764, 237)], '点心', '红帘右侧窄幅，手持托盘的站立者'),
        ('OA 6568', [(857, 154)], '斯特拉斯堡陶壁钟', '两扇窄墙板之间，钟壳为蓝白彩釉'),
        ('OA 5089', [(853, 314)], '托桌', '壁钟下方，深色曲边桌面'),
        ('OA 5109', [(854, 290)], '座钟', '已排除该候选。OA 5109 的登记高度与托桌上的小钟不符'),
        ('RF 2002 25', [(966, 231)], '游戏', '右侧窄墙板，人物围桌而坐'),
    ],
    608: [
        ('OA 12449', [(945, 231)], '蓝底护墙板', '金色枝叶和下方人物纹章，当年装饰与现状须分开'),
        ('OA 12449 3 et 4', [(318, 183)], '门框与门楣画', '镜门上沿半圆内的小天使'),
        ('OA 12449 1', [(681, 109)], '壁炉镜', '镜面后方为对侧护墙板的倒影'),
        ('OA 10512', [(526, 218)], '十灯吊灯', '蓝色系带，镜门内另见倒影'),
        ('OA 9996|OA 9997', [(605, 521), (705, 522)], '一对花箱', '壁炉顶两侧，白釉方身。中央的钟需另核来源'),
        ('OA 11302|OA 11303', [(884, 605), (945, 621)], '一对海豚纹香罐', '画面右下，蓝白色镂空盖'),
        ('R 358', [(530, 622)], '瓷茶具', '小桌上的透明罩内，尺寸小，组合待复核'),
        ('OA 10463', [(504, 643)], '肾形桌', '茶具下方可见桌面凹角，需与 OA 6609 核对'),
    ],
}



def export(name, header, content, write):
    filename = HERE / name
    if write:
        with filename.open('w', newline='', encoding='utf-8-sig') as f:
            writer = csv.writer(f)
            writer.writerow(header)
            writer.writerows(content)
    with filename.open(newline='', encoding='utf-8-sig') as f:
        assert list(csv.reader(f)) == [header] + content
    print(name, len(content))


def main(write):
    totals, changed, pins = Counter(), [], []
    for number, groups in SIGHTS.items():
        ref = next(z for z in LEVEL if z['n'] == str(number))
        src = 'https://collections.louvre.fr/media/room_image/' + quote(ref['img'].split('/')[-1])
        rows = read(f'{number}-audit.csv')
        index = {r['馆藏号']: r for r in rows}
        assert len(index) == len(rows)
        images = {r['ARK']: r['图片网址'] for r in read(f'{number}-images.csv') if r['复核图序'] == '1'}
        for r in rows:
            status = classify(number, r)
            totals[status] += 1
            if status != STATUSES[0]:
                changed.append([str(number), r['ARK'], r['馆藏号'], status, r['2025年6月位置'],
                                r['复核位置'], r['修订日'], r['复核日'], r['馆方档案']])
        width, height = FRAMES[number]
        used = set()
        for inventory, points, subject, note in groups:
            ids = inventory.split('|')
            refs = [index[i] for i in ids]
            assert not used.intersection(ids) and len(ids) == len(points)
            used.update(ids)
            sightings = []
            for x, y in points:
                assert 0 < x < width and 0 < y < height
                sightings.append(f'{100*x/width:.2f},{100*y/height:.2f}')
            status, = {classify(number, r) for r in refs}
            join = lambda field: ' | '.join(r[field] for r in refs)
            pins.append([str(number), subject, '成组，左右未定' if len(ids) > 1 else '单条',
                         ' | '.join(sightings), join('馆藏号'), join('ARK'), status,
                         join('尺寸'), note, src, ref['credit'], join('馆方档案'),
                         ' | '.join(images[r['ARK']] for r in refs)])
        print(number, len(groups), 'observations', len(used), 'inventory numbers')
    assert [totals[s] for s in STATUSES] == [261, 15, 31, 163, 1]
    print(totals)
    export('605-608-changes.csv', ['厅号', 'ARK', '馆藏号', '类别', '2025年6月位置', '复核位置',
                                   '修订日', '复核日', '馆方档案'], changed, write)
    export('605-608-sightings.csv', ['厅号', '照片中可见部分', '对应方式', '图像百分比X,Y', '馆藏号', 'ARK',
                                     '位置复核', '馆方尺寸', '辨认线索', '未裁切厅照', '厅照署名',
                                     '馆方档案', '首幅馆藏图'], pins, write)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true')
    main(parser.parse_args().write)

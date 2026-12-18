"""Cross-check the two 2018 plates of Salle Jean-François Oeben.
Photo coordinates are observations, not a physical hanging register.
The archival inventory does not provide the order of paired objects.
"""
import argparse
import csv
from hashlib import sha256
from pathlib import Path
import re

here = Path(__file__).resolve().parent
source = 'https://commons.wikimedia.org/?curid='
first, second = '67184845', '67184854'
hashes = {
    first: '3849a143a9a2bb7122e0deea510252d3682fbefc828e492c45b27d16ea20b8f8',
    second: '69bec6064c8ee289aac07d93b7142f7ba5045fd2d3825756be886cadc691f180',
}
assert sha256((here.parent / 'public/rooms/291799.jpg').read_bytes()).hexdigest() == (
    '598f16d51c1dee1121d5aefcf70afe3267ad26addbe71ec1c076ff5aff65a479'
)
# 960 by 720 pixels, in the order of the Commons files above. The same
# accession need not be visible in the other photograph.
points = [
    ('OA 6529', '后墙正中', '500,57', '377,68', '白盘、花枝和底端的贝壳，顶部被裁切'),
    ('OA 6542 1|OA 6542 2', '挂钟两侧', '334,110|737,86', '81,86|583,147', '托花枝的五臂壁灯'),
    ('OA 12010|OA 12011', '壁灯与挂钟下方', '418,192|601,191', '254,209|472,228', '托架向下收成两条交叉的尾巴'),
    ('OA 3893|OA 3894', '两座托架上', '411,143|597,133', '260,152|483,171', '浅绿色瓷身、深金色支座与花形钮盖'),
    ('OA 9994', '后墙中央', '501,347', '361,394', '粉色石面、四条弯腿、横撑上的天鹅与童子'),
    ('TH 693', '中央长桌上', '482,292', '390,319', '泉水女神斜倚在高低不同的山石间，右侧有一株树'),
    ('OA 10530 1|OA 10530 2', '泉水女神两侧', '422,299|549,307', '316,341|461,330', '螺旋灯柱、童子和不对称的足'),
    ('OA 6541', '中央长桌右边', '685,461', '559,419', '一张只有两层抽屉的狭长曲腿桌'),
    ('OA 10553', '针线桌上', '687,397', '558,380', '白瓷碗两旁各有一件小像，下方为暗色托盘'),
    ('OA 10458', '最左侧转角', '83,319', '', '上方开门后可见两列各三只抽屉'),
    ('OA 10984|OA 10985', '立式柜顶', '72,252|98,252', '', '白瓷双耳瓶，瓶身凸起的花果与绿色耳部'),
    ('OA 6558', '左后墙', '270,353', '', '小柜立于桌面后缘，前方翻下写字面'),
    ('OA 6164', '左后桌柜顶', '289,300', '', '两条长槽一高一低，侧壁呈阶梯形'),
    ('OA 6502', '左前桌上', '201,355', '211,493', '有花纹的椭圆托盘上置四只瓷盂'),
    ('OA 10404', '右前方机关桌', '496,465', '710,438', '第 3 至 7 张图的黑漆阅读架、菱格和桌面花篮'),
    ('OA 10001', '右侧墙前', '870,453', '727,364', '柜子顶部升起露出隔层，前面的抽屉已展开'),
    ('OA 10552', '勃艮第式桌上', '831,371', '702,335', '深绿色瓷狮背上伸出两个金色烛座'),
    ('OA 12120', '最右侧墙上', '', '842,131', '中央椭圆画面、红帷幔、落花与交叉丰饶角'),
    ('OA 8278|OA 8279', '中央柜前地面', '242,498', '520,598', '两件炉具从斜角相互遮挡，无法分辨单件边缘'),
    ('OA 10461', '左前桌', '138,384', '265,557', '第 11 张馆图的菱形锁孔、深色叶片与贴腿铜饰，桌上有 OA 6502'),
    ('OA 9335', '右端门帘下的桌子', '870,626', '870,404', '候选，第 9 张馆图可见写字板与交叉纹样，OA 10461 第 8 张馆图也有相同纹样'),
    ('OA 7856', '待核', '', '', '小型望远镜，未辨认出绿色网格，不能凭尺寸放到桌上'),
]
# Isolate readings by source image and depth. Do not fit one global scale.
measures = [
    (first, 'OA 6541', 'Hauteur', 407, 576, '右前足至台面'),
    (second, 'OA 6541', 'Hauteur', 392, 510, '左前足至台面'),
    (first, 'OA 6542 1', 'Hauteur', 55, 184, '左侧壁灯可见上下沿'),
    (second, 'OA 6542 2', 'Hauteur', 87, 221, '右侧壁灯可见上下沿'),
    (first, 'OA 12010', 'Hauteur', 165, 236, '左侧托架'),
    (first, 'OA 12011', 'Hauteur', 158, 245, '右侧托架'),
    (second, 'OA 12010', 'Hauteur', 176, 267, '左侧托架'),
    (second, 'OA 12011', 'Hauteur', 193, 267, '右侧托架'),
    (second, 'OA 9994', 'Hauteur', 366, 575, '前足与近侧石面边沿'),
    (second, 'OA 10404', 'Hauteur', 425, 585, '前排机关桌左前足至台面，剔除阅读架'),
]

def table(name):
    with (here / ('611-' + name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def store(name, fields, rows, write):
    if write:
        with (here / ('611-' + name + '.csv')).open('w', encoding='utf-8-sig', newline='') as f:
            csv.writer(f).writerows([fields, *rows])
    assert table(name) == [dict(zip(fields, map(str, row))) for row in rows]


def check(args):
    if args.photos:
        for key, digest in hashes.items():
            assert sha256((args.photos / (key + '.jpg')).read_bytes()).hexdigest() == digest
    audit = {r['馆藏号']: r for r in table('audit')}
    all_photos = [r for r in table('images') if r['复核图序']]
    images = {r['ARK']: r for r in all_photos if r['复核图序'] == '1'}
    samples = {r['ARK']: r for r in table('comparison')}
    texts = table('readings')
    assert len(all_photos) == 250
    plates = {(r['ARK'], r['复核图序']): r for r in all_photos}
    desks = table('desks')
    assert len(desks) == 7
    assert {(r['馆藏号'], int(r['复核图序'])) for r in desks} == {
        ('OA 10461', 2), ('OA 10461', 8), ('OA 10461', 9), ('OA 10461', 11),
        ('OA 9335', 1), ('OA 9335', 9), ('OA 9335', 10),
    }
    for detail in desks:
        ark = audit[detail['馆藏号']]['ARK']
        assert detail['ARK'] == ark and detail['比对部位']
        img = plates[ark, detail['复核图序']]
        for field in ['图片网址', '复核署名']:
            assert detail[field] == img[field]
        assert re.fullmatch('[0-9a-f]{64}', detail['SHA-256'])
        assert max(int(detail[field]) for field in ['宽像素', '高像素']) == 1500
        if detail['复核图序'] == '1':
            assert detail['SHA-256'] == samples[ark]['SHA-256']
    assert len(images) == len(samples) == len(audit) == len(texts) == 28
    assert {r['馆藏号'] for r in texts} == set(audit)
    for field in ['中文导读', '英文导读']:
        assert len({t[field] for t in texts}) == len(texts)
    for t in texts:
        r = audit[t['馆藏号']]
        ark = r['ARK']
        assert ark == t['ARK'] and r['题名'] == t['馆方题名']
        assert r['馆方档案'] == t['馆方档案'] and t['中文名称'] and t['英文名称']
        assert len(t['中文导读']) >= 35 and len(t['英文导读']) >= 75
        assert samples[ark]['来源'] == images[ark]['图片网址']
        assert samples[ark]['署名'] == images[ark]['复核署名']
        assert re.fullmatch('[0-9a-f]{64}', samples[ark]['SHA-256'])
    rows = []
    used = set()
    for group, place, a, b, reason in points:
        names = group.split('|')
        for name in names:
            assert name not in used
            used.add(name)
        status = ('未辨认' if not a and not b else '组内次序未定' if len(names) > 1 else
                  '待核' if reason.startswith('候选') else '特征比对')
        for points_on_plate in (a, b):
            for mark in filter(None, points_on_plate.split('|')):
                x, y = map(int, mark.split(','))
                assert 0 < x < 960 and 0 < y < 720
        rows.append([group, '|'.join(audit[n]['ARK'] for n in names), place, status,
                     a, b, reason, source+first if a else '', source+second if b else ''])
    assert used == set(audit)
    store('sightings', ['对象', 'ARK', '相对位置', '比对', '图一像素', '图二像素', '观察依据',
                        '现场图一', '现场图二'], rows, args.write)
    rows = []
    for photo, inv, dim, a, b, feature in measures:
        size = float(re.search(dim + r' ([0-9,]+) cm', audit[inv]['尺寸'])[1].replace(',', '.'))
        rows.append([source+photo, inv, feature, size, a, b, *[f'{(b-a+i)/size:.3f}' for i in (0,-6,6)]])
    store('scale', ['现场图', '尺寸依据', '测段', '厘米', '像素起', '像素止', '像素每厘米',
                    '下限', '上限'], rows, args.write)
    print('611. Checked 28 bilingual readings, 250 source images, 22 comparisons and 10 measured spans.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    parser.add_argument('--photos', type=Path)
    check(parser.parse_args())

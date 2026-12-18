"""Record individual sightings, keeping paired components and historical
references separate. No room coordinates are derived from the points.
"""
import argparse
import csv
from pathlib import Path
from collections import Counter

HERE = Path(__file__).resolve().parent
PHOTO = 'https://collections.louvre.fr/media/room_image/AE240147.jpg'
FIELDS = ['ARK', '馆藏号', '来源', '图像横坐标百分比', '图像纵坐标百分比', '历史柜号',
          '匹配把握', '组合或部件', '图像依据', '复核位置相同', '馆方档案']

# Audrey Viger, 2024, resized to 1380 x 698. Viewed towards the centred end.
POINTS = [
    ('203380', 0, 701, 50, '高', '', '天顶画南端的波留克列特斯名签及圆形图案'),
    ('277325', 40, 163, 407, '高', '', '左近柜最前方的带翼狮，舌头下垂，基座及前爪可辨'),
    ('277262', 40, 241, 413, '高', '', '带翼狮后方独立架起的狮首，口张开，颈部断面向下'),
    ('278567', 40, 243, 353, '中', '', '狮首后上方的发卷与圆眼，头部大部分被遮挡'),
    ('277200', 40, 318, 367, '较高', '', '左近柜远端见翼形与转向侧面的长发，躯干位于展台后'),
    ('298046', 32, 709, 412, '高', 'Cp 5194 床身', '红陶床身后面，床足被小型骨灰瓮部分遮挡'),
    ('298047', 32, 661, 367, '高', 'Cp 5194 盖', '同一器物上部，背向相机的双人像，手臂向画面右侧伸出'),
    ('298034', 32, 771, 420, '高', 'Cp 5169 与 Cp 5170 瓮身', '中央柜近排最右的屋形小瓮，山墙端朝向相机'),
    ('298035', 32, 771, 404, '高', 'Cp 5169 与 Cp 5170 盖', '同一小瓮的双坡屋顶'),
    ('252667', 32, 690, 433, '较高', 'Cp 5186 与 Cp 5187 瓮身', '左起第二件，侧面朝向相机，四足间见横带'),
    ('298039', 32, 695, 407, '较高', 'Cp 5186 与 Cp 5187 盖', '仰卧像的头部朝向画面右端'),
    ('298043', 32, 634, 433, '中', 'Cp 5193 瓮身', '最左的立足双人小瓮，短边朝向相机'),
    ('298044', 32, 633, 400, '中', 'Cp 5193 盖', '小瓮上可见两位坐者的层叠轮廓'),
    ('298415', 39, 1193, 399, '高', 'MN 1161 瓮身', '右近柜顶层近端，双臂向前，器腹下收'),
    ('298416', 39, 1191, 345, '高', 'MN 1161 盖', '同一器物上面，女性头部，平刘海，长发贴近颈部'),
    ('267801', 39, 1150, 361, '较高', '', '紧邻人形盖的独立头像，颈部与鼻梁较长'),
    ('267800', 39, 1125, 358, '中', '', '较小的独立头像，头顶平齐，外轮廓近圆柱形'),
    ('267802', 39, 1100, 361, '中', '', '远端低矮的圆形盖，面部仰起，轮廓部分被柜框挡住'),
    ('277272', 39, 1084, 526, '高', '', '右近柜底层，横贯展台的长条石质浮雕'),
    ('277263', 39, 1153, 463, '较高', '', '第二层靠近相机一侧的厚石板，矩形舞蹈浮雕'),
]
# In Shonagon's three frontal views the lid and bed are above one another.
FRONTS = [
    (142544067, 419, 297, 197, 228, 234, 97),
    (143183091, 419, 283, 202, 225, 249, 79),
    (189017607, 419, 277, 202, 225, 249, 79),
]


def check(write=False):
    with (HERE/'663-audit.csv').open(encoding='utf-8-sig', newline='') as src:
        records = {row['ARK']: row for row in csv.DictReader(src)}
    assert len(records) == 634
    changes = Counter(r['复核位置'].split(' (')[0] for r in records.values()
                      if r['2025年6月位置'] != r['复核位置'])
    assert changes == {'Rome': 12, 'San Francisco': 6, 'Bayonne': 2, 'non exposé': 8}
    total = sum(changes.values())
    print(len(records)-total, 'unchanged,', total-changes['non exposé'], 'elsewhere,',
          changes['non exposé'], 'off display')
    rows = []

    def add(a, cab, u, v, certainty, part, detail, url):
        r = records['cl010' + a]
        before = r['2025年6月位置']
        assert before.endswith('Vitrine ' + str(cab) if cab else 'Salle des Séances')
        assert 0 < u < 1 and 0 < v < 1
        match = '是' if r['复核位置'] == before else '否'
        rows.append([r['ARK'], r['馆藏号'], url, f'{u*100:.2f}', f'{v*100:.2f}',
                     str(cab or ''), certainty, part, detail, match, r['馆方档案']])

    for a, cab, x, y, certainty, part, detail in POINTS:
        add(a, cab, x/1380, y/698, certainty, part, detail, PHOTO)
    for page, w, h, bx, by, lx, ly in FRONTS:
        photo = 'https://commons.wikimedia.org/?curid=' + str(page)
        add('298046', 32, bx/w, by/h, '高', 'Cp 5194 床身', '床沿和支脚，正面', photo)
        add('298047', 32, lx/w, ly/h, '高', 'Cp 5194 盖', '床上的双人像，正面', photo)

    assert len({r[0] for r in rows}) == len(POINTS)
    assert {r[0] for r in rows if r[-2] == '否'} == {'cl010277263', 'cl010298043', 'cl010298044'}
    dest = HERE/'663-sightings.csv'
    if write:
        with dest.open('w', encoding='utf-8-sig', newline='') as target:
            csv.writer(target).writerows([FIELDS, *rows])
    with dest.open(encoding='utf-8-sig', newline='') as src:
        assert list(csv.reader(src)) == [FIELDS, *rows]
    print(len(rows), 'image points,', len(POINTS), 'distinct records, 3 changes')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    check(parser.parse_args().write)

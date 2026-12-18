"""Verify the 2014 plate, selected detail locations and photographic scale.
All coordinates are in OO140375.jpg, in pixels from its upper left corner.
Use --write to regenerate the two derived tables. Optionally supply the
directory of original <ARK>.jpg plates with --photos for byte checks.
"""
import argparse
import csv
from hashlib import sha256
from pathlib import Path
import re

here = Path(__file__).resolve().parent
photo = here.parent / 'public/rooms/291798.jpg'
plate = 'https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/OO140375.jpg'
assert sha256(photo.read_bytes()).hexdigest() == '2c689e0c6e3b07f592bde2940bf3b17a2726276f29503697e9e9f5d7eb0bad3c'

# Several reflections have the correct profiles. Use the opaque furniture,
# supports and their cast shadows to restrict readings to the central bay.
# Shared coordinates do not specify the left/right accession within a pair.
marks = [
    ('OA 10456', '正中', '475,374', '外形相符', '狩猎图、台面下沿两处拉手。以 2018 年斜视图复核，椭圆开光的 OA 11193 在右柜'),
    ('OA 7605', '斗柜台面', '475,270', '外形相符', '中央圆形黑底表盘，外围花枝，底部两尊卧像'),
    ('OA 8062|OA 8063', '斗柜台面', '420,302|530,302', '成对，未分左右', '口沿两侧高出的鎏金曲柄，腹下收窄'),
    ('OA 11147|OA 11148', '左右紫色方台', '294,259|641,259', '成对，未分左右', '人像支撑的多枝瓷烛台，最上方一盏居中'),
    ('OA 12240 1|OA 12240 2', '背景墙', '355,155|596,155', '成对，未分左右', '人形托举两个灯臂，外侧高而内侧低，投影落在墙面'),
    ('OA 8056|OA 8057|OA 8058|OA 8059', '背景墙四个托架', '423,208|456,181|495,181|526,208',
     '组别候选，未分单件', '下、上、上、下四尊人像，高度与四季组吻合。排除外侧玻璃反射的重复人像'),
    ('OA 7626', '左侧低桌', '327,361', '候选', '浅色平顶，弯足下层另有托板。需与另一角度的侧面核对'),
    ('OA 8170', '右侧低桌', '640,372', '候选', '深色斑驳顶面，曲边及下层。左面及边饰有待复核'),
    ('OA 8060', '左侧低桌桌面', '326,331', '候选', '扬起前腿的白马和骑手，马头朝右。需排除同为骑马形的 OA 8052'),
    ('OA 10990|OA 10991', '左侧低桌下层', '318,401|337,401', '组别候选，未分单件', '一对细小立像，底板上方十余像素，不能辨认手持物'),
    ('OA 9533', '左后方青花纹转角柜', '136,362', '候选', '柜面弧线及蓝色花叶围成的浅色开光。照片左端有遮挡，须与 OA 11292 核对'),
    ('CL 20835', '左后方柜顶', '127,298', '候选', '中心高起的浅色盖，左右附有小像，底部可见金色卷足'),
    ('OA 10874', '最左侧', '53,331', '候选', '浅色椅框和弧顶靠背，座面前沿由近景斗柜遮挡'),
]
# Width and height are measured independently to expose mismatches in the
# assumed object identity. These ranges are pixel endpoint readings only.
scales = [
    ('OA 10456', '中央台面横向', 'Largeur', 386, 565),
    ('OA 10456', '中央斗柜高度', 'Hauteur', 314, 439),
    ('OA 7605', '钟体高', 'Hauteur', 231, 319),
    ('OA 8062', '成对花瓶高度，左件', 'Hauteur', 288, 318),
    ('OA 11147', '成对瓷烛台高度，左件', 'Hauteur', 218, 295),
    ('OA 11148', '成对瓷烛台高度，右件', 'Hauteur', 217, 295),
    ('OA 12240 1', '成对壁灯高度，左件', 'Hauteur', 120, 190),
    ('OA 12240 2', '成对壁灯高度，右件', 'Hauteur', 120, 190),
    ('OA 7626', '左侧低桌高度', 'Hauteur', 349, 449),
    ('OA 8170', '右侧低桌高度', 'Hauteur', 357, 465),
]


def table(name):
    with (here / ('610-' + name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def store(name, fields, rows, write):
    if write:
        with (here / ('610-' + name + '.csv')).open('w', encoding='utf-8-sig', newline='') as f:
            csv.writer(f).writerows([fields, *rows])
    assert table(name) == [dict(zip(fields, map(str, row))) for row in rows]


def check(args):
    audit = {r['馆藏号']: r for r in table('audit')}
    images = {r['ARK']: r for r in table('images') if r['复核图序'] == '1'}
    samples = {r['ARK']: r for r in table('comparison')}
    assert len(images) == len(samples) == len(audit) == 45
    for inv, r in audit.items():
        ark = r['ARK']
        sample = samples[ark]
        assert sample['馆藏号'] == inv and sample['来源'] == images[ark]['图片网址']
        assert sample['署名'] == images[ark]['复核署名']
        assert re.fullmatch('[0-9a-f]{64}', sample['SHA-256'])
        if args.photos:
            data = (args.photos / (ark + '.jpg')).read_bytes()
            assert sha256(data).hexdigest() == sample['SHA-256']
    texts = table('readings')
    assert len(texts) == len(audit)
    for field in ['中文导读', '英文导读']:
        assert len({t[field] for t in texts}) == len(audit)
    assert {t['馆藏号'] for t in texts} == audit.keys()
    for t in texts:
        r = audit[t['馆藏号']]
        assert r['ARK'] == t['ARK'] and r['题名'] == t['馆方题名']
        assert r['馆方档案'] == t['馆方档案']
        assert t['中文名称'] and t['英文名称']
        assert len(t['中文导读']) >= 35 and len(t['英文导读']) >= 75
    seen, rows = set(), []
    for group, position, points, confidence, feature in marks:
        members = group.split('|')
        assert len(members) == len(points.split('|'))
        assert not seen.intersection(members)
        seen.update(members)
        for point in points.split('|'):
            x, y = map(int, point.split(','))
            assert 0 <= x < 950 and 0 <= y < 500
        rows.append([group, '|'.join(audit[n]['ARK'] for n in members), position, points, confidence, feature, plate])
    store('front', ['馆藏号或组别', 'ARK', '位置', '像素横纵坐标', '匹配情况', '观察依据', '实景'], rows, args.write)
    rows = []
    for inv, feature, dim, a, b in scales:
        r = audit[inv]
        cm = float(re.search(dim + r' ([0-9,]+) cm', r['尺寸'])[1].replace(',', '.'))
        rows.append([inv, r['ARK'], feature, dim, cm, a, b, *[f'{(b - a + d) / cm:.3f}' for d in (0, -4, 4)]])
    store('scale', ['尺寸来源', 'ARK', '测段', '字段', '厘米', '像素起', '像素止', '像素每厘米', '读点下限', '读点上限'],
          rows, args.write)
    print('610. Checked 45 bilingual readings and catalogue references,', len(marks), 'visual comparisons and', len(rows), 'measurements.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    parser.add_argument('--photos', type=Path)
    check(parser.parse_args())

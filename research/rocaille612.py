"""Cross-check the two 2018 plates of Salle Rocaille.
Photo coordinates are observations, not a physical hanging register.
The archival inventory does not provide the order of paired objects.
"""
import argparse
import csv
from hashlib import sha256
from pathlib import Path
import re
import gzip
import json

here = Path(__file__).resolve().parent
source = 'https://commons.wikimedia.org/?curid='
first, second = '67160386', '67160402'
official = 'https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/_ES_4875.jpg'
hashes = {
    '176181914': 'a2aa94ea5b0ead49657da979a5595509b779941bd5ff0797f57eb334f0fbeffe',
    '67160418': '553709e9d2e7f2937ac7be07e179c0f5a8d5611f44f14ceef4bb0fcf0dc39cbf',
    first: '59a88d73a92ed5e34c7514d1ca800a21428b2af0a392900776a136fd130cadc2',
    second: 'fcaa810f4bffde1f4ec056ad3d7562865f820c7f93e65796a9f723820b5075b3',
}
assert sha256((here.parent / 'public/rooms/291800.jpg').read_bytes()).hexdigest() == (
    '15b7ddc4ac507d3dea66c4a57578774d5f71fc623c3b42bf7461dff6176ba40a'
)
# 960 by 720 pixels, in the order of the Commons files above. The same
# accession need not be visible in the other photograph.
# The third plate is the Louvre photograph, 950 by 500 pixels.
points = [
    ('RF 289', '门上画', '未辨认', '', '', '', '两张全景都朝向挂毯，镜子没有映出可读的画面'),
    ('RF 288', '门上画', '未辨认', '', '', '', '同尺寸成对，需反向照片确定两幅各自位置'),
    ('OA 5130', '靠墙桌上方镜面', '特征比对', '', '95,222', '682,61', '第二张见钟壳、圆盘和顶部童子，第三张是镜中反射'),
    ('OA 5138', '天花中央', '特征比对', '538,99', '411,73', '665,12', '十二枝透明垂饰，图三只见下部'),
    ('OA 6564', '写字桌后方', '特征比对', '', '301,496', '', '深色小树之间坐着戴帽的乐师，身旁的小犬被桌面遮住'),
    ('OA 9515', '壁炉前', '左右待核', '', '', '659,369', '左转海神吹海螺，由转向推定为右边，图一被炉屏遮挡'),
    ('OA 9516', '壁炉前', '左右待核', '', '', '533,352', '右转海神左手持海螺，由转向推定为左边'),
    ('OA 10667', '大挂毯左侧转角', '特征比对', '', '334,252', '512,92', '桑丘双臂举起，图三为镜中反射'),
    ('OA 12447 1', '靠墙桌上方', '候选', '', '132,289', '', '窄镜馆照与整面大镜宽度关系不明，需判别拼接与来源'),
    ('OA 12450', '右墙壁炉', '特征比对', '906,479', '', '600,206', '宽横梁正中卷边大纹章，立柱两边对称'),
    ('OA 6562', '前排中间', '特征比对', '500,557', '722,567', '', '梨树枝上黄梨，梯子在树干左侧'),
    ('OA 10540', '壁炉正中', '特征比对', '890,391', '', '598,123', '黑色犀牛、白色表盘，下有金饰音乐匣'),
    ('OA 12202', '壁炉前偏左', '特征比对', '823,544', '', '', '绿色织物和弯脚，2021 年照片中移开，2025 年照片再次出现'),
    ('OA 5127', '左墙镜下', '特征比对', '', '105,533', '', '两足之间的龙形横撑，右足被桌面遮挡'),
    ('OA 5876', '壁炉内侧', '候选', '934,554', '', '593,303', '宽边与椭圆浮雕相符，纹样不清，需核实画心'),
    ('OA 10664', '正对参观者的整墙', '特征比对', '208,210', '747,189', '58,131', '人群、红裙、两级台阶和下部徽章，图三仅见边框'),
    ('OA 5496 1', '斗柜上左侧', '左右待核', '217,449', '667,423', '', '白瓷和金色高柄朝外，编号暂按从左到右'),
    ('OA 6540', '靠墙桌与斗柜之间', '特征比对', '236,684', '244,545', '', '皮革顶面与中部弧线，四足在图二可见'),
    ('OA 5496 2', '斗柜上右侧', '左右待核', '300,446', '752,425', '', '与左壶成镜像，次序由柄的朝向推断'),
    ('OA 10666', '大挂毯右侧转角', '特征比对', '630,247', '', '266,70', '铠甲骑士、长矛、台座和上方的小风车'),
    ('OA 12449 5 et 6', '有壁板的门口', '未辨认', '', '', '', '缺少能看清双蛇杖和门洞顶部彩绘的照片'),
    ('OA 6565', '斗柜前左侧', '特征比对', '206,570', '548,482', '', '红花、披蓝色长衣的立姿人物与左侧卷叶'),
    ('OA 12377 1', '壁炉镜左缘', '候选', '777,296', '', '472,27', '只可确认双枝轮廓，鹦鹉造型和组内序号仍待复核'),
    ('OA 9488', '大挂毯下方', '特征比对', '296,553', '720,503', '', '大理石顶面，金色锁孔，黑漆底上斜置楼阁'),
    ('OA 12377 2', '壁炉镜右缘', '候选', '', '', '745,25', '2021 年照片裁去上部，需核实鹦鹉与组内序号'),
    ('OA 9411 B', '斗柜右侧近处', '特征比对', '410,492', '931,505', '', '蓝衣和粉裙女子相依，两人腿部呈三角形'),
    ('OA 9411 C', '左墙转角的写字桌后', '特征比对', '', '258,474', '', '画面上部红衣男子，下部有红色衣褶'),
    ('OA 9411 D', '壁炉旁靠墙', '特征比对', '700,496', '', '337,243', '画面右侧树冠向外斜伸，旁有浅色衣裙'),
    ('OA 9411 E', '斗柜左侧近处', '特征比对', '45,519', '564,472', '', '女子头部向右倾，身后有一片深蓝色树荫'),
    ('OA 9411 F', '斗柜左侧远处', '候选', '', '464,463', '', '被直背椅遮挡，仅见椅背上缘，按剩余编号推测'),
    ('OA 9411 G', '斗柜与壁炉转角', '特征比对', '512,490', '', '97,244', '上方红色直立身影，下方深蓝色裙摆，右侧白色栏杆'),
    ('OA 6561', '写字桌与斗柜之间', '旧陈列', '43,596', '456,499', '78,323', '长裙人物直立在两棵树之间，衣摆拖向右方，2021 年移到炉前左排靠近镜头一端'),
    ('OA 6563', '第一排近写字桌端', '旧陈列', '400,611', '534,553', '', '红衣女子坐在树下，右手一侧衣裙下有深蓝色折线'),
    ('OA 6566', '第一排近壁炉端', '旧陈列', '646,530', '924,601', '220,312', '俄耳甫斯身穿黄蓝条纹衣，动物围在两侧，另有近照可比'),
]
# Read each measurement in the plane where it occurs.
measures = [
    (source + first, 'OA 5496 1', 'Hauteur', 402, 491, '左壶含柄至底足'),
    (source + first, 'OA 5496 2', 'Hauteur', 396, 481, '右壶含柄至底足'),
    (source + second, 'OA 5496 1', 'Hauteur', 372, 453, '左壶含柄至底足'),
    (source + second, 'OA 5496 2', 'Hauteur', 374, 460, '右壶含柄至底足'),
    (source + second, 'OA 9488', 'Hauteur', 453, 596, '斗柜左边台面到足端'),
    (source + second, 'OA 6540', 'Hauteur', 545, 690, '曲边写字桌近边至左前足'),
    (source + first, 'OA 12202', 'Hauteur', 445, 700, '炉屏最高处至近足'),
    (official, 'OA 12450', 'Hauteur', 187, 387, '壁炉横梁至左柱下端'),
    (official, 'OA 12450', 'Largeur', 454, 745, '横梁石板两端'),
    (official, 'OA 10540', 'Hauteur', 34, 186, '犀牛钟顶部至音乐匣底'),
]

def table(name):
    with (here / ('612-' + name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def store(name, fields, rows, write):
    if write:
        with (here / ('612-' + name + '.csv')).open('w', encoding='utf-8-sig', newline='') as f:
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
    assert len(all_photos) == 169
    assert len(images) == len(samples) == len(audit) == len(texts) == 31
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
    chairs = {v['馆藏号']: v for v in table('chairs')}
    assert sorted(chairs) == [f'OA {i}' for i in range(6561, 6567)]
    other = {k for k in chairs if k not in audit}
    assert other == {'OA 6561', 'OA 6563', 'OA 6566'}
    for name, row in chairs.items():
        ark = row['ARK']
        if args.notices:
            raw = gzip.decompress((args.notices / (ark + '.json.gz')).read_bytes())
            assert sha256(raw).hexdigest() == row['SHA-256']
            record = json.loads(raw)
            assert record['currentLocation'] == row['复核位置']
            assert name == record['objectNumber'][0]['value']
            assert record['modified '] == row['修订日']
            assert len(record['image']) == int(row['复核图数'])
        assert row['复核位置'] == row['2025年6月位置']
        if name in other:
            assert row['复核位置'] == 'non exposé'
        else:
            assert row['ARK'] == audit[name]['ARK'] and 'Salle 612' in row['复核位置']
    samples_old = table('suite')
    assert len(samples_old) == 4
    assert {v['馆藏号'] for v in samples_old} == other | {'OA 6564'}
    for row in samples_old:
        ark = row['ARK']
        assert ark == chairs[row['馆藏号']]['ARK']
        with gzip.open(here.parent / 'public/catalog' / (ark[:-3] + '.json.gz')) as f:
            record = json.load(f)[ark]
        image = record['image'][0]
        assert record['currentLocation'] == chairs[row['馆藏号']]['2025年6月位置']
        assert image['urlImage'] == row['来源'] and image['copyright'] == row['署名']
        assert re.fullmatch('[0-9a-f]{64}', row['SHA-256'])
    by_name = {**audit, **chairs}
    assert len(points) == len(by_name) == len({p[0] for p in points}) == 34
    rows = []
    for name, part, status, a, b, c, why in points:
        assert name in by_name and part and why
        assert (status == '旧陈列') == (name in other)
        assert (status == '未辨认') == (not (a or b or c))
        for mark, w, h in ((a, 960, 720), (b, 960, 720), (c, 950, 500)):
            if mark:
                x, y = map(int, mark.split(','))
                assert 0 < x < w and 0 < y < h
        rows.append([name, by_name[name]['ARK'], part, status, a, b, c, why,
                     source+first if a else '', source+second if b else '', official if c else ''])
    store('sightings', ['对象', 'ARK', '相对位置', '比对', '图一像素', '图二像素', '图三像素',
                        '观察依据', '现场图一', '现场图二', '馆方照片'], rows, args.write)
    rows = []
    for photo, inv, dim, a, b, feature in measures:
        size = float(re.search(dim + r' ([0-9,]+) cm', audit[inv]['尺寸'])[1].replace(',', '.'))
        rows.append([photo, inv, feature, size, a, b, *[f'{(b-a+i)/size:.3f}' for i in (0,-6,6)]])
    store('scale', ['现场图', '尺寸依据', '测段', '厘米', '像素起', '像素止', '像素每厘米',
                    '下限', '上限'], rows, args.write)
    print('612. Verified 31 bilingual readings, six chairs, 34 placement checks and ten measured spans.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    parser.add_argument('--photos', type=Path)
    parser.add_argument('--notices', type=Path)
    check(parser.parse_args())

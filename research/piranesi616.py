"""Check the inventory and reconstruct sightlines in the Salle Piranèse.

All camera coordinates refer to real plates. No world positions are assigned
by this script. A photograph can identify a pair without resolving its order.
"""
from pathlib import Path
from hashlib import sha256
from PIL import Image
from collections import Counter
import csv
import gzip
import json
import argparse

here = Path(__file__).resolve().parent


def read(name):
    with (here / ('616-' + name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def save(name, columns, rows):
    with (here / ('616-' + name + '.csv')).open('w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(columns)
        w.writerows(rows)


def check_photos(photos):
    sources = read('sources')
    assert [r['照片'] for r in sources] == ['291804', '80288766', '80288814', '80288884']
    for r in sources:
        key = r['照片']
        if key == '291804':
            p = here.parent / 'public' / 'rooms' / '291804.jpg'
        elif photos:
            p = photos / (key + '.jpg')
        else:
            continue
        assert sha256(p.read_bytes()).hexdigest() == r['SHA-256']
        with Image.open(p) as im:
            assert im.size == (int(r['宽']), int(r['高']))
            im.verify()
    return {r['照片']: (int(r['宽']), int(r['高'])) for r in sources}


def inventory():
    rows = read('audit')
    images = {(r['ARK'], r['复核图序']): r for r in read('images') if r['复核图序']}
    old = {r['ARK']: r for r in rows}
    assert len(old) == len(rows) == 164 and len(images) == 426
    assert sum(int(r['旧图数']) for r in rows) == 425
    plates = read('comparison')
    assert {r['ARK'] for r in plates} == old.keys() and len(plates) == 164
    for r in plates:
        a = r['ARK']
        ref = images[a, '1']
        assert r['馆藏号'] == old[a]['馆藏号'] and r['题名'] == old[a]['题名']
        assert r['较新位置'] == old[a]['复核位置']
        assert r['馆图'] == ref['图片网址'] and r['署名'] == ref['复核署名']
        assert len(r['首图 SHA-256']) == 64 and int(r['宽']) > 0 and int(r['高']) > 0
    readings = read('readings')
    assert {r['ARK'] for r in readings} == old.keys() and len(readings) == 164
    for r in readings:
        assert r['馆藏号'] == old[r['ARK']]['馆藏号']
        assert r['中文题名'] and r['English title']
        assert min(len(r[k]) for k in ['中文介绍', 'English description']) >= 35
        assert not any(t in r['中文介绍'] for t in ['图版', '校准', '误差', '档案', '模型'])
    for r in read('cabinets'):
        a = r['ARK']
        with gzip.open(here.parent / 'public' / 'catalog' / (a[:-3] + '.json.gz')) as f:
            obj = json.load(f)[a]
        assert obj['objectNumber'][0]['value'] == r['馆藏号']
        portrait = {'OA 10472': 'Louis XIV', 'OA 10471': 'Henri IV'}[r['馆藏号']]
        assert portrait in obj['description']
        assert portrait.replace('Henri', 'Henry') in next(x['English title'] for x in readings if x['ARK'] == a)
    absent = {r['馆藏号'] for r in rows if 'Salle 616' not in r['复核位置']}
    assert absent == {'MNE 1340', 'MNE 542'}
    current = [r for r in rows if 'Salle 616' in r['复核位置']]
    assert len(current) == 161
    print(len(rows), 'records,', len(current), 'in room,', len(images), 'plates,',
          len({r['首图 SHA-256'] for r in plates}), 'distinct cover files')
    return rows


def calibrate(rows):
    # Height of 46 px and width of 81 px at the front face of the east
    # cabinet. Using both checks the pixel aspect before estimating depth.
    for i in [24, 25]:
        assert '117 cm' in rows[i]['尺寸'] and '206 cm' in rows[i]['尺寸']
        assert '58,8 cm' in rows[i]['尺寸']
    assert '353 cm' in rows[66]['尺寸'] and '120 cm' in rows[66]['尺寸']
    length = (841.7 - 819.1) * .65
    width = (152.3 - 138.7) * .65
    # Working hypothesis: exposure near the west entrance, axis horizontal
    # and parallel to the window wall. Fitted far wall, not the cabinet face.
    horizontal, vertical = 81 / 2.06, 46 / 1.17
    cabinet = .5 * (horizontal + vertical)
    far = cabinet * (length - .588) / length
    focal = far * length
    wall = 307 / far
    pendant = 268 / 3.53
    observed_x = focal / pendant
    check = [
        ['东墙矮柜正面宽', 81, 2.06, horizontal, 81 / vertical, 81 / vertical - 2.06],
        ['东墙矮柜正面高', 46, 1.17, vertical, 46 / horizontal, 46 / horizontal - 1.17],
        ['东墙面宽与导览图', 307, width, far, wall, wall - width],
        ['中窗 LL 10 至西墙距离与平面中轴', 268, length / 2, pendant, observed_x, observed_x - length / 2],
        ['中窗 LL 10 宽与馆藏尺寸', 88, 1.20, pendant, 88 / pendant, 88 / pendant - 1.20],
        ['东墙地面至檐口下沿', 220, '', far, 220 / far, ''],
    ]
    save('scale', ['标尺或复核', '读数像素', '参照米', '像素每米', '推算米', '有向差米'],
         [[r[0]] + [round(v, 4) if isinstance(v, float) else v for v in r[1:]] for r in check])
    print('East wall', round(wall, 3), 'm vs plan', round(width, 3),
          'm. Candelabrum along axis', round(observed_x, 3), 'm from west.')


def marks(rows, photos):
    # Plate A is looking west, B east and C towards the south door.
    # Coordinates for A–C read on a 780 by 585 reduction and written at
    # native plate resolution. Keep the camera observations independent.
    refs = []
    def plate(photo, width):
        name = str(photo)
        pw, ph = photos[name]
        def record(x, y, label, indices=(), status='单件'):
            u, v = round(x * pw / width), round(y * pw / width)
            assert 0 < u < pw and 0 < v < ph
            for i in indices:
                assert 'Salle 616' in rows[i]['复核位置']
            ident = ' | '.join(rows[i]['馆藏号'] for i in indices)
            arks = ' | '.join(rows[i]['ARK'] for i in indices)
            if len(indices) > 1 and status == '单件':
                status = '成对，次序待核'
            refs.append([name, label, u, v, ident, arks, status])
        return record
    mark = plate(291804, 950)
    mark(465, 212, '坐姿战神马尔斯背面', [2])
    mark(639, 228, '南墙门以东的安提诺乌斯', [0])
    mark(182, 194, '北面中窗皮拉内西烛台', [66])
    mark(782, 218, '南门西侧绿色瓶', [20])
    mark(696, 222, '南门东侧红色瓶', [21])
    for x, y in [(782, 311), (698, 291)]:
        mark(x, y, '瓶下槽纹柱', [32, 37], '柱身配对，高度记载有差异')
    mark(359, 283, '东墙靠北的路易十四肖像矮柜', [24])
    for x in [336, 388]:
        mark(x, 252, '矮柜上的美第奇式小瓶', [18, 22])
    mark(360, 250, '矮柜中央斑岩碗', [34], '器形及组合待复核')
    mark(360, 257, '碗下鎏金座', [14], '承托关系待复核')
    mark(83, 292, '北墙西桌的深色盖罐', [27], '盖钮和双耳，待复核')
    mark(95, 328, '北墙西侧靠墙桌', [5, 36])
    mark(284, 284, '北墙东侧靠墙桌', [5, 36])
    mark(254, 168, '北墙东侧花环镜', [33, 38])
    mark(40, 130, '北墙西侧花环镜局部', [33, 38])
    mark(737, 39, '南门横楣浮雕', (), '建筑构件，待识别')
    mark = plate(80288766, 780)
    mark(233, 301, '朝东的坐姿战神马尔斯', [2])
    mark(34, 282, '西南墙受伤的亚马孙', [1])
    mark(536, 261, '北面中窗皮拉内西烛台', [66])
    for x in [63, 119]:
        mark(x, 350, '西墙门南的分格矮柜', [13, 35])
    mark(281, 336, '西墙门北的深底镶嵌矮柜', [4], '深色玳瑁底与黄铜线条')
    mark(322, 336, '西墙门北的黄铜底镶嵌矮柜', [28], '黄铜底与深色线条')
    mark(158, 290, '西门南侧灰斑石柱', [11], '浅色颗粒与金色柱头，材质待核')
    mark(251, 290, '西门北侧深色石柱', [8], '褐色斑块与金色柱头，材质待核')
    for x, y in [(433, 250), (723, 191)]:
        mark(x, y, '北墙花环镜', [33, 38])
    mark(746, 352, '北墙东桌青绿色瓶', [10, 29])
    mark(455, 422, '中部鎏金桌近景', (), '2019 年陈列，未配号')
    mark(311, 362, '中部鎏金桌远景', (), '2019 年陈列，未配号')
    mark = plate(80288814, 780)
    mark(83, 328, '坐姿战神马尔斯侧背面', [2])
    mark(236, 279, '北窗皮拉内西烛台', [66])
    mark(373, 270, '北墙东侧花环镜', [33, 38])
    mark(595, 301, '东墙双色密涅瓦', [68], '依据衣褶、色差和位置')
    mark(536, 382, '东墙靠北的路易十四肖像矮柜', [24])
    mark(673, 382, '东墙靠南的亨利四世肖像矮柜', [25])
    mark(532, 336, '靠北矮柜中部斑岩碗', [34], '承托关系待复核')
    mark = plate(80288884, 780)
    mark(672, 297, '坐姿战神马尔斯侧面', [2])
    mark(320, 286, '南墙安提诺乌斯', [0])
    mark(440, 280, '南门东侧红色瓶', [21])
    mark(16, 276, '东墙双色密涅瓦', [68], '依据衣褶、色差和位置')
    mark(510, 92, '南门横楣浮雕', (), '建筑构件，待识别')
    # The second pass uses native-resolution readings. Keep the dark
    # shafts at the west door distinct from the green ones at the window.
    mark = plate(80288766, 1920)
    for x, y in [(960, 714), (1115, 744)]:
        mark(x, y, '北墙西桌两端青绿石柱', [6, 23], '绿斑与无金饰的柱头，次序待核')
    mark(1066, 796, '北墙西桌东端深绿色盖罐', [3], '金色人形双耳与横带，待核')
    mark(1003, 794, '北墙西桌西端深色盖罐', [27], '金色羊首与弧形罐腹，待核')
    mark(1734, 821, '北墙东桌上的阿波罗与琴形支架', [144], '左臂倚靠的卷曲支架')
    mark(229, 623, '西门南组中央直立双人浮雕', [130], '人物轮廓与宽高比，待核')
    mark(740, 646, '西门北组中央侧坐人物', [129], '右侧直边与断口方向，待核')
    mark = plate(80288814, 1920)
    mark(839, 717, '北墙东桌西侧浅黄色石柱', [19], '浅黄斜纹与科林斯柱头')
    mark(1045, 762, '北墙东桌东侧斑岩柱', [7], '暗红色柱身与金色柱头')
    mark(1045, 716, '斑岩柱的金色柱头', [39], '与 MR 1077 组合')
    mark(947, 837, '北墙东桌阿波罗与琴形支架', [144], '左臂倚靠的卷曲支架')
    for x in (906, 993):
        mark(x, 866, '北墙东桌青瓷瓶', [10, 29])
    mark(1301, 703, '东墙北组的三角卷草残片', [113], '螺旋与斜断口，待核')
    mark(1367, 684, '东墙北组持花环的躯干残片', [131], '拱形右缘与花环，待核')
    mark(1609, 660, '东墙南组带花环的胜利女神残片', [120], '右侧圆断面与底边，待核')
    mark(1708, 656, '东墙南组单朵卷草残片', [117], '安装时纹带在下，馆藏图在上，待核')
    for x in (1600, 1688):
        mark(x, 728, '东墙南组下排相向的狮鹫', [159, 160], 'MNE 563 两段，中缝两边次序待核')
    mark = plate(80288884, 1920)
    mark(1008, 737, '南门东侧冠顶有胸像的花环祭坛', [72], '顶端胸像、两角面具与下垂花环')
    mark(1016, 625, '花环祭坛上方的狮鹫残片', [158], '失头坐兽与下部叶带，待核')
    mark(762, 694, '安提诺乌斯东侧的高烛台', [70], '蹄足与两层叶饰，按南墙投影高约 2.24 米')
    mark(864, 694, '安提诺乌斯西侧的低烛台', [40], '三角座、爪足与顶饰，按南墙投影高约 1.84 米')
    save('sightings', ['照片', '读点', '横像素', '纵像素', '候选馆藏号', '候选 ARK', '判断'], refs)
    print('Photo sightings', len(refs), Counter(r[0] for r in refs))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--photos', type=Path)
    args = parser.parse_args()
    catalogue = inventory()
    calibrate(catalogue)
    marks(catalogue, check_photos(args.photos))


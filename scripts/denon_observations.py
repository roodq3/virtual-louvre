"""Join photographic observations to the two dated records without moving an exhibit.

Coordinates in the table are percentages of the whole photograph. They are
not room positions. Rerun after generating the Denon -1 register.
"""
import csv
import json
from urllib.parse import quote
from pathlib import Path

from review_floor import write_table

ROOT = Path(__file__).resolve().parents[1]
# Museum ARK suffix, abscissa, ordinate, feature visible in the reference view.
# In the 160 photograph the four virtues can be seen behind RF 4452.
OBSERVATIONS = {
    '160': [
        ('093145', 36.7, 35.7, '石屏后白色四像，左一，侧转、手持蛇，衣褶绕腰'),
        ('093143', 42.2, 35.7, '左二，右手垂剑，左手在胸前'),
        ('093144', 47.2, 35.7, '左三，手执棒，足边有狮'),
        ('093146', 52.3, 35.7, '最右，右手在胸前，长裙直褶'),
    ],
    '169': [
        ('093565', 11.8, 43, '左前独立高柜，长发垂至腿部，双手合拢'),
        ('094747', 32.8, 52.3, '14 号长柜，左下角赤膊半身像，双手交叉'),
        ('093998', 35.6, 48.2, '14 号长柜中央偏左，上部竖幅跪祷女子与书架'),
        ('094704', 41.3, 48.0, '14 号长柜右上，天使双翼向上，衣带卷曲'),
        ('094712', 48.5, 50.3, '柱后 13 号独立小柜，侧面长卷发青年与长袍'),
        ('095354', 56.5, 49.4, '壁挂小柜内，三人围绕斜卧的基督'),
        ('094268', 62.8, 55.8, '中央独立柜，基督骑驴，按 2019 年照片记录，复查地点有变'),
        ('094139', 70, 51.6, '后方亮窗内左侧，长发立像'),
        ('093749', 77.0, 51.6, '后方亮窗内右侧，面向右侧的跪祷基督'),
    ],
    '170': [
        ('256122', 12, 70.7, '左前柜金色器皿，上扬的长柄与船形器腹'),
        ('263514', 21.0, 60, '左侧柜中带足的长方形陶棺，短边朝向镜头'),
        ('276874', 45.6, 51.5, '中轴左侧独立柜，长裙立像，右手置胸前'),
        ('279000', 55.3, 52, '中轴尽端台座上的萨摩斯少女，头部缺失，裙褶垂直'),
        ('263918', 68.9, 40.3, '右侧长柜上层左缘，高足喇叭形瓶'),
        ('267925', 71.8, 41.7, '13 号柜上层，喇叭形瓶右邻。斜颈横带、肩部三条带与腹部竖向舌纹'),
        ('254781', 81.3, 40.1, '13 号柜上层靠右两壶的左件，前景立框挡住一半，依瘦长颈、较小腹径和柜号暂推，待核'),
        ('254780', 83.8, 40, '13 号柜上层最右，右耳、腹部双涡纹，比较 MNB 2058 第三视图与 CA 550 第一视图，次序待核'),
        ('260672', 30.3, 55.8, '左侧 20 号柜，双耳罐肩部与横纹，左边受遮挡'),
        ('260674', 31.6, 61.8, '20 号柜前排两马和人物，双耳罐与鸟纹壶之间'),
        ('260673', 34.0, 58.9, '20 号柜右侧，圆腹和斜口，壶柄朝左'),
        ('262652', 73.4, 50.5, '透过前排玻璃可见钟形衣裙、细长颈部和双腿'),
        ('268439', 64.2, 51.8, '右侧后方，碗身多层纹带与独立高足座，右侧部分遮挡'),
    ],
    '171': [
        ('278094', 79.6, 42.7, '最右搁板的长方形墓碑，希腊文字上下有连续花饰'),
        ('276736', 42.1, 52.9, '拱口左侧高碑，下段弧形接缝，中央有显著的缺口'),
    ],
    '185': [
        ('319072', 35.6, 58.4, '2019 年入口长柜近端，灰泥头像置于高台上，较新档案标作未展出'),
        ('330266', 57.2, 62.7, '同一长柜远端，尾端上卷的狮形器，较新档案标作未展出'),
    ],
    '186': [
        ('277333', 20.6, 59.1, '近处展墙第一幅，山形屋顶下方是敞开的柱廊'),
        ('250130', 32.2, 58.6, '近处展墙第二幅，横向长屋顶，左右两塔'),
        ('278568', 52.7, 58.4, '第一组展墙右端，两树围着教堂内部'),
        ('278569', 63.4, 58.5, '第二组展墙最左，年轻人双手持蛇'),
        ('277328', 65.2, 58.4, '第二组展墙左二，火焰中的人物'),
        ('277329', 66.7, 58.3, '第二组展墙左三，柱子遮住一角的狮子和猎犬'),
        ('277330', 70.4, 58.5, '第二组展墙右端，双羚羊分居杯子两侧'),
        ('250169', 91.7, 55.2, '尽头壁面，上部几何带，和下方交战图共用一张馆图'),
        ('277136', 93.6, 60.0, '尽头壁面，下部亚马孙人战斗图，中央缺失'),
        ('250194', 88.1, 73.1, '地面中央走道铺面，密集的圆形开光与卷草纹'),
        ('250148', 84.4, 84.5, '地面前景唱诗席铺面，花格中心与长条铭文边框'),
    ],
}


def generate():
    with (ROOT / 'reports/Louvre-Denon-B1-audit.csv').open(encoding='utf-8-sig') as f:
        audit = {row['ARK']: row for row in csv.DictReader(f)}
    rooms = json.loads((ROOT / 'src/core/levels.json').read_text())['-1']['zones']
    references = json.loads((ROOT / 'src/rooms/lower/lowerPhotos.json').read_text())
    displayed = {w['ark']: w for w in json.loads((ROOT / 'src/rooms/lower/lowerArt.json').read_text())}
    output, seen = [], set()
    for room, objects in OBSERVATIONS.items():
        if room == '160':
            _, _, credit, url, _ = references[room][0]
        else:
            # Two distinct rooms have the number 186. This is the mosaic display.
            z = next(z for z in rooms if z['n'] == room and (room != '186' or z['id'] == '292042'))
            url = quote(z['img'].replace('cache/resolve/room_image_style/', ''), safe=':/%')
            credit = z['credit']
        for suffix, x, y, detail in objects:
            ark = 'cl010' + suffix
            r = audit[ark]
            assert ark not in seen and 0 < x < 100 and 0 < y < 100
            assert r['历史厅号'] == ('169' if room == '160' else room)
            if room == '160':
                assert 'Salle 160' in r['复查位置原文'] and 'Travée 02' in r['复查位置原文']
            item = displayed.get(ark)
            link = ''
            if item and item['n'] == room:
                link = '?art=' + str(item['id'])
                if r['历史厅号'] == room:
                    assert r['同厅场景参数'] == link, ark
                else:
                    assert not r['同厅场景参数'], ark
                if room in ('160', '169', '170', '185'):
                    assert [item['id'], x, y] in references[room][0][4], ark
            seen.add(ark)
            output.append([ark, r['馆藏号'], r['原题'], r['历史厅号'], r['2025 年 6 月位置原文'],
                           r['复查位置原文'], r['馆方修订日期'], room, x, y, detail, url, credit,
                           r['馆方条目'], r['档案参数'], r['同厅场景参数'] or '未对应历史同厅展位',
                           link or '未设置场景点位'])
    write_table(ROOT / 'reports/Louvre-Denon-B1-observations.csv',
                ['ARK', '馆藏号', '题名', '历史厅号', '2025 年 6 月位置原文', '复查位置原文', '馆方修订日期',
                 '照片所示厅号', '全图横向百分比', '全图纵向百分比', '照片识别依据', '现场照片', '署名',
                 '馆藏条目', '档案参数', '历史同厅场景', '照片所在厅场景'], output)
    print(len(output), 'additional observations linked to the collection register')


if __name__ == '__main__':
    generate()

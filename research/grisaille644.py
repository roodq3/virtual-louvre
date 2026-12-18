"""Reconcile the eight photographs of INV 8472 with the two doorway views.

The points are observations in the oriented source images, not world
coordinates. Leave the two inferred south-wall panels unmeasured.
"""
import argparse
import csv
import io
from pathlib import Path

HERE = Path(__file__).resolve().parent
ARK = 'cl010065699'
REFS = {
    '东向': ('https://commons.wikimedia.org/?curid=66237278', 2112, 2816),
    '西向': ('https://collections.louvre.fr/media/room_image/CD150256.jpg', 2200, 1468),
    '馆方': ('https://collections.louvre.fr/ark:/53355/' + ARK, '', ''),
}
# x,y read on the uncropped originals, starting in the top left.
PANEL = [
    ('绘画的起源', '东墙北段', '东向', 357, 1414, '门框遮住大半，右侧小犬及帘幕可见，暂定'),
    ('科林斯柱头的起源', '东墙南段', '东向', 1463, 1455, '左侧篮上莨苕，右侧站立男子'),
    ('阿佩莱斯写生', '南墙东段', '东向', 1831, 1343, '多人横幅，画面右端坐姿人物与站立者，斜视'),
    ('希腊雕刻家临摹埃及雕像', '南墙中段', '馆方', '', '', '由主题顺序与画幅比例推测，待核'),
    ('菲狄亚斯写生', '南墙西段', '馆方', '', '', '由主题顺序与画幅比例推测，待核'),
    ('戏剧诗人指导演员排练', '西墙南段', '西向', 599, 279, '坐者与右臂举起的立者，中间有面具'),
    ('俄耳甫斯歌唱', '西墙北段', '西向', 1600, 274, '右侧持琴者，左下卧兽'),
    ('希腊古迹遭毁', '北墙', '馆方', '', '', '档案说明明确记载北墙'),
]


def make_table():
    with (HERE / '644-images.csv').open(encoding='utf-8-sig', newline='') as f:
        images = [r for r in csv.DictReader(f) if r['ARK'] == ARK]
    assert len(images) == len(PANEL) == 8
    data = io.StringIO(newline='')
    writer = csv.writer(data)
    writer.writerow(['ARK', '馆方图序', '主题', '位置', '依据', '参照图宽', '参照图高', '横像素',
                     '纵像素', '参照来源', '作品图', '作品图署名'])
    for i, (entry, image) in enumerate(zip(PANEL, images), 1):
        title, wall, ref, x, y, reason = entry
        url, width, height = REFS[ref]
        assert image['旧图序'] == image['复核图序'] == str(i)
        if width:
            assert 0 < x < width and 0 < y < height
        else:
            assert x == y == ''
        writer.writerow([ARK, i, title, wall, reason, width, height, x, y,
                         url, image['图片网址'], image['复核署名']])
    return data.getvalue().encode('utf-8-sig')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true')
    path = HERE / '644-grisaille.csv'
    result = make_table()
    if parser.parse_args().write:
        path.write_bytes(result)
    assert path.read_bytes() == result
    print('INV 8472. Eight panels, five photo observations, one documented wall, two inferred positions.')


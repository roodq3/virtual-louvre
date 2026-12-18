"""Check the display photographs whose filenames refer to room 644 case 2.

Do not infer a room or a case number from the filenames. Each point is
recorded inside the object on a 860 x 573 reference, before any cropping.
"""
import argparse
import csv
import io
from pathlib import Path

HERE = Path(__file__).resolve().parent
PLATES = {
    87394482: [
        ('E 5786', 286, 190, '展签可读，柜底左侧的无头男子'),
        ('E 11604', 500, 203, '展签可读，其右为双手捧龛者'),
    ],
    87387797: [
        ('E 2518', 313, 102, '与背景的狒狒为同一组，最左后排的国王'),
        ('E 20570', 605, 421, '第4项，双手高举箱子的孩童'),
    ],
    87387686: [
        ('E 5784 A', 248, 146, '第5项，侧面对着小龛的跪者，另见近照题签'),
        ('N 1593', 41, 259, '第8项，展签可读，单膝着地者'),
        ('E 4692', 129, 244, '第9项，展签可读，双臂在身前弯曲的祭司'),
        ('N 5048', 240, 237, '第10项，展签可读，双手举瓶者'),
        ('E 3029', 676, 117, '右侧单独的展签可读，跪姿的佩之灵'),
    ],
    79202427: [
        ('E 10659', 102, 327, '左一，头戴双冠的隼'),
        ('E 11556', 300, 251, '左二，木座上坐姿的女子'),
        ('N 3979', 453, 209, '居中，头戴双冠的站立神像'),
        ('N 5055', 620, 129, '右二，头冠高出画面的奈费尔图姆'),
        ('E 10665', 740, 225, '右一，冠羽缺失的奈费尔图姆'),
    ],
}


def read_records(room):
    with (HERE / f'{room}-audit.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def register():
    records = read_records(643)
    other = {r['ARK'] for r in read_records(644)}
    output = io.StringIO(newline='')
    writer = csv.writer(output)
    writer.writerow(['ARK', '旧主号', '参照图宽', '参照图高', '横像素', '纵像素', '观察依据',
                     '2025年6月位置', '复核位置', '照片来源', '馆方档案'])
    seen, moved = set(), set()
    for photo, observations in PLATES.items():
        for inv, x, y, feature in observations:
            assert inv not in seen and 0 <= x < 860 and 0 <= y < 573
            seen.add(inv)
            record, = [r for r in records if r['馆藏号'] == inv]
            old, recent = record['2025年6月位置'], record['复核位置']
            assert record['ARK'] not in other
            assert 'Salle 643' in old and old.endswith('Vitrine 21')
            if recent != old:
                moved.add(inv)
            writer.writerow([record['ARK'], inv, 860, 573, x, y, feature, old, recent,
                             f'https://commons.wikimedia.org/?curid={photo}', record['馆方档案']])
    assert len(seen) == 14 and moved == {'E 5784 A', 'E 10665'}
    return output.getvalue().encode('utf-8-sig')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true')
    data = register()
    path = HERE / '643-21.csv'
    if parser.parse_args().write:
        path.write_bytes(data)
    assert path.read_bytes() == data
    print('14 candidates in 643 case 21, two later moves. No duplicate in 644.')


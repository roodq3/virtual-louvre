"""Reproduce the room 606 scale readings. Inputs remain in the local photo
cache. Projection offsets refer to the facing observer and stay separate
from accession dimensions.
"""
import argparse
import csv
from hashlib import sha256
from pathlib import Path
from PIL import Image
from marquetry606 import ROOT, read_images


def check(folder, write):
    images = read_images(folder)
    with (ROOT / '606-audit.csv').open(encoding='utf-8-sig', newline='') as f:
        records = {r['馆藏号']: r for r in csv.DictReader(f)}

    def length(num, label):
        for field in records[f'OA {num}']['尺寸'].split(' · '):
            if field.startswith(label + ' ') and field.endswith(' cm'):
                return float(field.split()[1].replace(',', '.'))
        raise ValueError(num)

    rows = [['依据', '馆藏号', '所估位置或尺寸', '图像读数像素', '参照尺寸厘米', '推算值厘米', '限制']]

    def add(file, num, label, pixel, scale, value, note):
        names = [f'OA {num}']
        if str(num).startswith('10516'):
            names = ['OA 10516 1', 'OA 10516 2']
        if num in (11959, 11960):
            names = ['OA 11959', 'OA 11960']
        assert all(n in records for n in names)
        rows.append([file, ' | '.join(names), label, pixel, scale, f'{value:.1f}', note])

    for k in (5451, 5452):
        width = length(k, 'Largeur')
        assert width == 82
        # Three grey cutoffs around the silhouette of each cabinet.
        for level in [90, 100, 110]:
            x0, top, x1, foot = images[k].point(lambda p: p < level).getbbox()
            height = width * (foot - top) / (x1 - x0)
            assert 180 < height < 190
            add(f'{k}.jpg', k, '含架总高',
                f'{x1 - x0} × {foot - top}，灰度小于 {level}', '宽 82', height,
                '假设正面纵横比例近似相等，未校正镜头或足下阴影')
            if level == 100:
                seam = 638 if k == 5451 else 666
                add(f'{k}.jpg', k, '足底至上下分界',
                    f'纵坐标 {seam} 至 {foot}', '宽 82', width * (foot - seam) / (x1 - x0),
                    '分界取柜身下缘，不定义馆藏登记高度的量取范围')

    # Frontal 2014 image. The frame is slightly deeper than the glass.
    plane = length(12300, 'Largeur')
    assert plane == 483.5 and images[33409010].size == (960, 742)
    centre = (211 + 922) / 2
    cm = plane / (922 - 211)
    for k, u in [(5452, 323), (5451, 818), ('10516 1', 463), ('10516 2', 670)]:
        pair = str(k).startswith('10516')
        add('33409010.jpg', k, '壁灯组偏移' if pair else '龛内高柜偏移',
            f'木饰两缘 211 至 922，横坐标 {u}', '木饰宽 483.5', (u-centre)*cm,
            '以三面镜墙中轴为零，向右为正。壁灯序号未定' if pair else '柜前面在木饰之前，投影偏移可能偏大')
    assert length(5088, 'Hauteur') == 90
    add('33409010.jpg', 11029, '钟盘中心离地', '桌面 621，钟盘 382',
        '托桌高 90，木饰宽 483.5', 90 + (621 - 382) * cm, '取桌面上缘，同墙深度差未校正')

    # Direct fireplace view from the second image of OA 12302, 320 × 480.
    with (ROOT / '606-images.csv').open(encoding='utf-8-sig', newline='') as f:
        photo = next(x for x in csv.DictReader(f) if x['ARK'] == records['OA 12302']['ARK']
                     and x['复核图序'] == '2')
    assert photo['图片网址'].endswith('/0001113413_OG.JPG')
    p = folder / '0001113413_OG.JPG'
    assert sha256(p.read_bytes()).hexdigest() == 'b2daea6ac6c7951d31fc4800a6479dab7451a00c63455b2de0c13120509395ee'
    with Image.open(p) as im:
        assert im.size == (320, 480)
    h = length(12302, 'Hauteur')
    w = length(12302, 'Largeur')
    assert h == 357.5 and w == 167
    cv, ch = h / (334 - 36), w / (229 - 88)
    assert abs(cv / ch - 1) < .03
    add(p.name, 12302, '壁炉石板上缘离地', '石板 334，落地 441',
        '镜高 357.5 对应 298 像素', (441 - 334) * cv, '石板伸出镜面，采用两侧立柱的下缘')
    for k, x in [(11959, 124), (12241, 158), (11960, 194)]:
        add(p.name, k, '炉面陈列相对中轴', f'镜框两缘 88 至 229，横坐标 {x}',
            '镜宽 167', (x - 158.5) * ch,
            '盖罐左右藏号未定，仅确认组内两点' if k != 12241 else '群像位于两只盖罐之间')
    out = ROOT / '606-scale.csv'
    if write:
        with out.open('w', encoding='utf-8-sig', newline='') as f:
            csv.writer(f).writerows(rows)
    with out.open(encoding='utf-8-sig', newline='') as f:
        assert list(csv.reader(f)) == rows
    print(len(rows) - 1, 'checked scale readings')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--write', action='store_true')
    opts = parser.parse_args()
    check(opts.folder, opts.write)

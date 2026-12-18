"""Estimate relative shelf positions in the two alcoves beside the Breteuil room.

Run with --write to replace 619-bay.csv and 620-bay.csv. No downloaded
photograph is needed. Optional --photos PATH verifies the field references.
Use only measurements from a single exposure per case, even when the same
porcelain is recognisable in photographs taken in different years.
"""
from pathlib import Path
from statistics import median
from math import log1p
from hashlib import sha256
from argparse import ArgumentParser
import csv
import io
import re

here = Path(__file__).resolve().parent
# Candidate accession, image x centre, top and base, photographed feature,
# and any attribution or date caveat. One accession can describe two vases.
# No permanent inventory number can be inferred from pair orientation alone.
pair = '同形一对，编号次序未定'
observations = {
    619: [
        ('10899', 147, 518, 612, '上层左，四足座钟', ''),
        ('10274', 332, 491, 601, '上层中，绿地镂空盖瓶', ''),
        ('11836', 447, 593, 621, '上层右，左小花槽', pair),
        ('11837', 501, 595, 621, '上层右，右小花槽', pair),
        ('10657', 146, 689, 725, '左中，红色菱格分隔花槽', ''),
        ('10965', 323, 674, 762, '中央，船形香薰器', ''),
        ('10915', 478, 679, 722, '右中，大花槽', ''),
        ('11299', 321, 813, 866, '下方中央，天蓝地杯形瓶', ''),
        ('11906', 132, 890, 931, '柜底左，双耳花槽', pair),
        ('11907', 482, 868, 906, '柜底右，双耳花槽', pair),
        ('11300', 246, 842, 895, '下方偏左，海豚形香薰器', '仅列厅号，左右未定'),
        ('11301', 386, 834, 885, '下方偏右，海豚形香薰器', '仅列厅号，左右未定'),
        ('11304', 123, 772, 830, '下层左，双烛杯器左一', '两组外形相近，组次、组内左右均待核'),
        ('11305', 164, 769, 827, '下层左，双烛杯器左二', '两组外形相近，组次、组内左右均待核'),
        ('11306', 450, 762, 816, '下层右，双烛杯器右二', '两组外形相近，组次、组内左右均待核'),
        ('11307', 492, 761, 813, '下层右，双烛杯器右一', '两组外形相近，组次、组内左右均待核'),
        ('11027', 247, 607, 708, '船形器左上方，三枝壁灯', '历史陈列，现记未展出，左右未定'),
        ('11028', 390, 610, 706, '船形器右上方，三枝壁灯', '历史陈列，现记未展出，左右未定'),
    ],
    620: [
        ('10890', 292, 171, 259, '最上层左，深蓝盖瓶', '一号两件，左'),
        ('10591', 389, 152, 244, '最上层中，王室瓶', ''),
        ('10890', 478, 182, 266, '最上层右，深蓝盖瓶', '一号两件，右'),
        ('10256', 329, 283, 357, '第二层左，椭圆开光瓶', pair),
        ('11806', 386, 280, 358, '第二层中，折线纹瓶', ''),
        ('10257', 443, 286, 359, '第二层右，椭圆开光瓶', pair),
        ('11815', 251, 324, 410, '上方左，长袍立像', '底座状态未定'),
        ('11732', 508, 331, 415, '上方右，笛卡尔立像', ''),
        ('11025', 318, 372, 435, '中部左，喷泉瓶', '同形一对，另一馆图此层缺席'),
        ('11024', 386, 380, 435, '中部中央，天鹅瓶', '另一馆图此层缺席'),
        ('11026', 449, 373, 436, '中部右，喷泉瓶', '同形一对，另一馆图此层缺席'),
        ('11217', 223, 437, 514, '左侧交腿坐像', '与相对侧坐像待复核'),
        ('11220', 530, 438, 506, '右侧坐像', '与相对侧坐像待复核'),
        ('10260', 286, 454, 492, '下方左，花彩纹薰瓶', pair),
        ('10908', 383, 454, 511, '下方中央，回纹四足瓶', ''),
        ('10261', 475, 454, 490, '下方右，花彩纹薰瓶', pair),
        ('11115', 336, 479, 551, '近底左，蜥蜴瓶', ''),
        ('11347', 431, 485, 549, '近底右，星纹瓶', ''),
        ('10258', 177, 521, 594, '柜底最左，窄颈瓶', pair),
        ('11021', 278, 513, 596, '柜底左，坐像与箱匣', ''),
        ('11805', 483, 531, 587, '柜底右，抬臂坐像', ''),
        ('10259', 571, 517, 582, '柜底最右，窄颈瓶', pair),
    ]
}
# Reference x and two points on the visible line of support, not the gallery floor.
datum = {619: (320, (132, 931), (482, 906)), 620: (386, (177, 594), (571, 582))}


def read(filename):
    with (here / filename).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def fit(values):
    # The projected height of a fixed metre on a vertical plane changes
    # roughly linearly with image x. Theil-Sen reduces sensitivity to
    # missing finials, bases, shelf depths and uncertain identifications.
    slope = median((v-u)/(b-a) for a, u in values for b, v in values if b-a > 60)
    middle = median(v-slope*x for x, v in values)
    return slope, middle


def measure(room, source, write):
    audit = {r['馆藏号']: r for r in read(f'{room}-audit.csv')}
    mid, (u, a), (v, b) = datum[room]
    values, rows = [], []
    for code, x, top, base, caption, note in observations[room]:
        record = audit['OA '+code]
        dimensions = re.findall(r'Hauteur ([0-9,]+) cm', record['尺寸'])
        height = max(float(h.replace(',', '.')) for h in dimensions)/100
        classification = record['复核位置']
        assert classification.endswith('Vitrine 1B') or note.startswith(('仅列厅号', '历史陈列'))
        values.append((x-mid, (base-top)/height))
        rows.append((record, x, top, base, height, caption, note))
    if room == 620:
        assert {r['ARK'] for r, *_ in rows} == {
            r['ARK'] for r in audit.values() if r['复核位置'].endswith('Vitrine 1B')}
    m, scale = fit(values)
    out = io.StringIO(newline='')
    writer = csv.writer(out)
    writer.writerow('参照照片,ARK,馆藏号,识别点,中心X像素,顶部Y像素,底部Y像素,档案高度厘米,相对中线米,相对底线米,留出高度差厘米,较新登记,待查'.split(','))
    errors = []
    for i, (record, x, top, base, h, feature, note) in enumerate(rows):
        t = x-mid
        local = scale+m*t
        floor = a + (x-u)/(v-u)*(b-a)
        horizontal = log1p(m*t/scale)/m if abs(m) > 1e-8 else t/scale
        # Keep both members of the same accession out of its validation fold.
        slope, center = fit([p for j, p in enumerate(values) if rows[j][0]['ARK'] != record['ARK']])
        error = 100*((base-top)/(center+slope*t)-h)
        errors.append(abs(error))
        writer.writerow([source['照片'], record['ARK'], record['馆藏号'], feature, x, top, base,
                         round(h*100, 2), round(horizontal, 3), round((floor-base)/local, 3),
                         round(error, 2), record['复核位置'], note])
    target = here / f'{room}-bay.csv'
    payload = out.getvalue().encode('utf-8-sig')
    if write:
        target.write_bytes(payload)
    else:
        assert target.read_bytes() == payload
    print(room, len(rows), 'observations', round(scale, 2), 'px/m at centre',
          'absolute height residual in cm, median', round(median(errors), 2), 'max', round(max(errors), 2))


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--write', action='store_true')
    parser.add_argument('--photos', type=Path)
    args = parser.parse_args()
    for source in read('619-620-sources.csv'):
        if args.photos:
            file = args.photos / (source['照片']+'.jpg')
            assert sha256(file.read_bytes()).hexdigest() == source['SHA-256']
        measure(int(source['厅号']), source, args.write)


"""Local image scales of two glazed cases, in px/cm. No scene changes."""
import csv
import io
import statistics
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# Case, inventory, extent in the catalogue, start/end study pixels, observation.
# The pixel pairs are coordinates on the same study views as landau609.py.
SPANS = [
    (1, '10819', 'Longueur', 16.7, 538, 631, '左侧分规外高'),
    (1, '10821', 'Longueur', 16.1, 539, 632, '中间分规外高'),
    (1, '10820', 'Longueur', 14.2, 536, 616, '右侧分规外高'),
    (1, '10815', 'Longueur', 16.6, 666, 759, '竖笔左件'),
    (1, '10809 B', 'Longueur', 15, 671, 755, '竖笔右件'),
    (1, '10796', 'Diamètre', 10.5, 582, 641, '半圆量角器底边宽度，轮廓候选'),
    (1, '10748', 'Largeur', 9.7, 572, 626, '象限仪底边宽度，轮廓候选'),
    (4, '10767', 'Hauteur', 26.5, 763, 900, '下层后排镜筒全高'),
    (4, '10767', 'Hauteur', 33.7, 724, 889, '下层后排木盒全高'),
    (4, '10768', 'Hauteur', 9.5, 910, 964, '下层前排矮台上的黑色圆筒'),
    (4, '10769', 'Hauteur', 18.7, 874, 985, '下层前排圆片到三足支架底端'),
    (4, '10773', 'Longueur', 18, 452, 547, '中层横放棱镜，不含两端圆环'),
]


def table():
    out = io.StringIO(newline='')
    writer = csv.writer(out)
    writer.writerow(['柜号', '测图宽', '测图高', 'ARK', '馆藏号', '截取对象', '字段',
                     '厘米', '像素起', '像素止', '像素每厘米', '原始尺寸记录'])
    with (ROOT / '609-audit.csv').open(encoding='utf-8-sig') as f:
        works = {r['馆藏号']: r for r in csv.DictReader(f)}
    for cabinet, width, height in [(1, 760, 1189), (4, 745, 1088)]:
        rates = []
        for case, code, name, length, lo, hi, part in SPANS:
            if cabinet != case:
                continue
            work = works['OA ' + code]
            assert work['2025年6月位置'].endswith(f'Vitrine {case}')
            size = work['尺寸'].replace(',', '.').split(' · ')
            assert f'{name} {length} cm' in size
            rate = (hi - lo) / length
            writer.writerow([case, width, height, work['ARK'], work['馆藏号'], part,
                             name, length, lo, hi, f'{rate:.3f}', work['尺寸']])
            rates.append(rate)
        print(f'Case {cabinet}. Median {statistics.median(rates):.3f} px/cm, '
              f'range {min(rates):.3f} to {max(rates):.3f}')
    return out.getvalue().encode('utf-8-sig')


if __name__ == '__main__':
    blob = table()
    path = ROOT / '609-scales.csv'
    if '--write' in sys.argv:
        path.write_bytes(blob)
    assert path.read_bytes() == blob


"""Extract shared thresholds from the Sully level 1 walk mask.

A threshold is a consecutive run of rays on the five-pixel/unit grid.
The first and last numbered cells may be separated by the circulation
code 250. A wall (zero) or a third zone always breaks the ray. The spans
in this export are plan readings, not measured clearances on site.
"""
from collections import defaultdict
from itertools import groupby
from pathlib import Path
from statistics import median
import csv
import json
import argparse

from PIL import Image

HERE = Path(__file__).resolve().parent
ZONES = json.loads((HERE.parent/'src/core/levels.json').read_bytes())['1']['zones']
INDEX = {i: int(z['n']) for i, z in enumerate(ZONES, start=1)
         if z.get('n') in {str(k) for k in range(601, 633)}}
assert len(INDEX) == 32
LABELS = ['起点厅', '终点厅', '跨门方向', '通道轴心X图单位', '通道轴心Z图单位',
          '连续格数', '平面图开口估计米', '跨越公共区最大格数', '起点图区', '终点图区', '读取方式']
ORIGIN = (686*5, 135*5)
SCALE = .65
PATH = HERE/'601-622-passages.csv'


def scan(source, east):
    hits = defaultdict(list)
    if not east:
        source = source.transpose(Image.Transpose.TRANSPOSE)
    columns, rows = source.size
    data = source.tobytes()
    for i in range(rows):
        line = data[i*columns:(i+1)*columns]
        last, end = 0, -1
        for j, k in enumerate(line):
            if k == 250:
                continue
            if last in INDEX and k in INDEX and last != k:
                hits[last, k].append((i, (end+j+1)/2, j-end-1))
            last, end = k, j
    for (a, b), points in hits.items():
        for _, group in groupby(enumerate(points), key=lambda r: r[1][0]-r[0]):
            run = [p for _, p in group]
            # Suppress staircase edges at right angles to a longer opening.
            if len(run) < 5:
                continue
            along = median(p[1] for p in run)
            across = (run[0][0]+run[-1][0]+1)/2
            x, z = (along, across) if east else (across, along)
            gap = max(p[2] for p in run)
            if 608 in (INDEX[a], INDEX[b]) or 609 in (INDEX[a], INDEX[b]):
                # The two circulation lanes are indexed as slivers of the
                # salons at their edges. There is a wall between 608 and 609.
                continue
            yield [str(INDEX[a]), str(INDEX[b]), '向东' if east else '向南',
                   f'{(ORIGIN[0]+x)/5:.2f}', f'{(ORIGIN[1]+z)/5:.2f}', str(len(run)),
                   f'{len(run)*SCALE/5:.2f}', str(gap), f'1_{a}', f'1_{b}',
                   '跨公共通道视线，非直通门' if gap > 3 else '相邻图区交界，现场净宽待核']


def salon_doors(source):
    for k, direction, z in [(73, '南', 162.4), (74, '南', 162.4), (74, '北', 152.4)]:
        # Cut through the wall, outside the room polygon's narrow margin.
        pixels = [x for x in range(source.width)
                  if source.getpixel((x, round(z*5)-ORIGIN[1])) == k]
        assert pixels and pixels == list(range(pixels[0], pixels[-1]+1))
        x = (ORIGIN[0] + (pixels[0]+pixels[-1]+1)/2)/5
        yield [str(INDEX[k]), direction+'侧公共通道', '向'+direction, f'{x:.2f}', f'{z:.2f}',
               str(len(pixels)), f'{len(pixels)*SCALE/5:.2f}', '', f'1_{k}', '250',
               '墙带横截面，门扇和门框待核']
    # No matching northern opening to 608, or direct door into 609.
    for x in range(755*5, 762*5):
        assert source.getpixel((x-ORIGIN[0], round(152.4*5)-ORIGIN[1])) == 0
    for z in range(154*5, 162*5):
        assert source.getpixel((round(762.8*5)-ORIGIN[0], z-ORIGIN[1])) == 0


def passages():
    with Image.open(HERE.parent/'public/maps/1.png') as image:
        assert image.mode == 'L'
        source = image.crop((*ORIGIN, 915*5, 231*5))
    data = sorted([*scan(source, True), *scan(source, False), *salon_doors(source)])
    return data


def verify(path, rows, write):
    if write:
        with path.open('w', newline='', encoding='utf-8-sig') as output:
            csv.writer(output).writerows(rows)
    with path.open(encoding='utf-8-sig', newline='') as file:
        assert list(csv.reader(file)) == rows
    print(len(rows)-1, 'thresholds checked')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    data = passages()
    early = [r for r in data if int(r[0]) <= 622 and (not r[1].isdigit() or int(r[1]) <= 622)]
    late = [r for r in data if r not in early]
    for path, section in [(PATH, early), (HERE / '622-632-passages.csv', late)]:
        verify(path, [LABELS] + section, args.write)

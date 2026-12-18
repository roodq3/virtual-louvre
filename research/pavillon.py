"""Pavillon de l'Horloge. Check the two adjoining plans and the five notices.

Run without arguments for the offline plan. Optionally provide a directory
of the four 2019 column photographs, named after the ARKs (cl....jpg).
Keep the photographic distinction separate from the common diameter.
"""
from argparse import ArgumentParser
import csv
import json
from math import sqrt
from pathlib import Path
from statistics import mean

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SCALE = .65


def notice(zone):
    with (ROOT / f'research/{zone}-audit.csv').open(encoding='utf-8-sig', newline='') as src:
        data = {r['馆藏号']: r for r in csv.DictReader(src)}
    assert all(r['2025年6月位置'] == r['复核位置'] for r in data.values())
    return data


def passage(x, y, vertical):
    """Length of the connected region through an interior point in SVG units."""
    origin = round(x * 5), round(y * 5)
    step = (0, 1) if vertical else (1, 0)
    with Image.open(ROOT / 'public/maps/1.png') as image:
        assert image.getpixel(origin)
        def end(sign):
            index = 1
            while image.getpixel(tuple(v + sign * index * d for v, d in zip(origin, step))):
                index += 1
            return index
        return (end(-1) + end(1) - 1) / 5


def check():
    room, columns = notice(600), notice(232197)
    assert list(room) == ['SN 729']
    assert room['SN 729']['尺寸'] == 'Hauteur 450 cm · Largeur 253 cm'
    assert sorted(columns) == [f'MR {i}' for i in range(1118, 1122)]
    assert {r['尺寸'] for r in columns.values()} == {'Hauteur 207 cm · Diamètre 26 cm'}
    texts = json.loads((ROOT / 'research/pavillon-readings.json').read_bytes())
    assert set(texts) == {r['ARK'] for r in (room | columns).values()}
    for text in texts.values():
        for key in ('title', 'description'):
            zh, en = text[key]
            assert any('一' <= ch <= '鿿' for ch in zh) and any(ch.isascii() and ch.isalpha() for ch in en)
    level = json.loads((ROOT / 'src/core/levels.json').read_bytes())['1']['zones']
    # Official SVG rectangles are indexing areas. Inner faces are extracted
    # from the floor polygon and the wall mask, excluding masonry.
    for zone, size in [(291788, (25.5029, 22.0344)), (232197, (10.6219, 22.0344))]:
        record = next(z for z in level if z['id'] == str(zone))
        assert record['wing'] == 'Sully'
        print(zone, 'index rectangle only, m', *(round(n * SCALE, 3) for n in size))
    opening = passage(739.6, 251.3, True)
    north = passage(743.6, 239.4, False)
    south = passage(743.6, 262, False)
    assert (opening, north, south) == (6.6, 5.6, 5.6)
    print('Gate bay width and nominal jambs, m', opening * SCALE, round((opening * SCALE - 2.53) / 2, 2))
    print('Connections at both ends, m', round(north * SCALE, 2), round(south * SCALE, 2))
    print('Chapel centre line across the landing, SVG', 251.3)
    print('Gate opening sensitivity at 0.62 and 0.68 m/unit', *(round(opening * r, 3) for r in (.62, .68)))
    # SN 729, 0000239430_OG, 1050 by 1500. No assumption that the
    # horizontal and vertical scales agree in the frontal photograph.
    for label, length, outside, inside in [
        ('Gate inner width', 2.53, (198, 861), (278, 779)),
        ('Gate inner height', 4.50, (134, 1380), (570, 1380)),
    ]:
        total = outside[1] - outside[0]
        free = inside[1] - inside[0]
        low = length*(free-12)/(total+12)
        high = length*(free+12)/(total-12)
        print(label, 'm', round(length*free/total, 3),
              '6px each edge', round(low, 3), round(high, 3))
    return columns


def correlation(folder, columns):
    def grey(number):
        path = folder / (columns['MR ' + str(number)]['ARK'] + '.jpg')
        with Image.open(path) as pic:
            assert pic.size == (686, 1500)
            return pic.convert('L').tobytes()
    a, b = grey(1118), grey(1119)
    u, v = mean(a), mean(b)
    corr = sum((i-u)*(j-v) for i, j in zip(a, b)) / sqrt(sum((i-u)**2 for i in a)*sum((j-v)**2 for j in b))
    print('MR 1118 / 1119 full-frame luminance correlation', round(corr, 6))
    print('No inference of individual pedestal locations from the two numbers.')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('photos', type=Path, nargs='?')
    args = parser.parse_args()
    columns = check()
    if args.photos:
        correlation(args.photos, columns)


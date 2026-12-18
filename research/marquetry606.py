"""Compare the central panels of the Chagoury cabinets in five room views.

Use the unmodified JPEGs named in 606-marquetry-sources.csv. Coordinates
are edge coordinates in source pixels. No global camera calibration is
assumed. The adjacent translations test sensitivity to small picking errors.
"""
import argparse
import csv
from hashlib import sha256
from itertools import product
from math import sqrt
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parent
PLATES = {5451: (483, 259, 646, 530), 5452: (502, 291, 663, 549)}
# Left and right as seen when facing OA 12300, ignoring mirror images.
VIEWS = {
    33409010: [(305, 492, 342, 553), (800, 496, 836, 554)],
    49541733: [(70, 343, 99, 391), (360, 340, 375, 376)],
    49542273: [(576, 339, 592, 380), (911, 334, 949, 396)],
    90173426: [(203, 342, 230, 389), (485, 345, 498, 379)],
    606: [(757, 417, 780, 460), (1150, 408, 1190, 466)],
}


def pattern(image, edges):
    x, y, x2, y2 = edges
    assert 0 <= x < x2 <= image.width and 0 <= y < y2 <= image.height
    patch = image.resize((24, 40), Image.Resampling.LANCZOS, box=edges)
    a = patch.tobytes()
    mean = sum(a) / len(a)
    norm = sqrt(sum((v - mean) ** 2 for v in a))
    return [(v - mean) / norm for v in a]


def read_images(folder):
    result = {}
    with (ROOT / '606-marquetry-sources.csv').open(encoding='utf-8-sig', newline='') as f:
        for row in csv.DictReader(f):
            p = folder / row['图像文件']
            assert sha256(p.read_bytes()).hexdigest() == row['SHA256'], p
            with Image.open(p) as im:
                assert im.size == (int(row['宽']), int(row['高']))
                result[int(p.stem)] = im.convert('L')
    assert result.keys() == PLATES.keys() | VIEWS.keys()
    return result


def compare(folder, write):
    images = read_images(folder)
    models = [pattern(images[k], box) for k, box in PLATES.items()]
    results = [['照片', '面对镜墙', '柜门内框左上右下像素', 'OA 5451 相关系数', 'OA 5452 相关系数',
                '较接近的纹样', '平移一像素内同结果次数', '平移取样总数']]
    for key, pair in VIEWS.items():
        for side, (x, y, right, bottom) in enumerate(pair):
            trials = {}
            for dx, dy in product((-1, 0, 1), repeat=2):
                a = pattern(images[key], (x + dx, y + dy, right + dx, bottom + dy))
                trials[dx, dy] = [sum(v * w for v, w in zip(a, b)) for b in models]
            cor = trials[0, 0]
            winner = cor.index(max(cor))
            same = sum(c.index(max(c)) == winner for c in trials.values())
            label = list(PLATES)[winner]
            assert label == (5452, 5451)[side], (key, side, cor)
            results.append([f'{key}.jpg', ('左', '右')[side], f'{x} {y} {right} {bottom}',
                            *(f'{r:.3f}' for r in cor), f'OA {label}', str(same), str(len(trials))])
    dest = ROOT / '606-marquetry.csv'
    if write:
        with dest.open('w', encoding='utf-8-sig', newline='') as f:
            csv.writer(f).writerows(results)
    with dest.open(encoding='utf-8-sig', newline='') as f:
        saved = list(csv.reader(f))
    assert len(saved) == len(results) and saved[0] == results[0]
    for a, b in zip(saved[1:], results[1:]):
        assert a[:3] == b[:3] and a[5:] == b[5:]
        assert max(abs(float(a[i]) - float(b[i])) for i in (3, 4)) <= .002
    print('Verified both marquetry panels in', len(VIEWS), 'room photographs')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--write', action='store_true')
    opts = parser.parse_args()
    compare(opts.folder, opts.write)

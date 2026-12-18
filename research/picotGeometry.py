"""Approximate 644 floor positions from the 2200 x 1468 CD150256 photograph.

Use receding lines selected on the wall dado and floor for the westward
vanishing point. A display edge and the measured height of N 402 estimate
the camera height. All pixel observations refer to the full image.
"""
import csv
from pathlib import Path

HERE = Path(__file__).resolve().parent
LINES = [
    (1783, 932, 1958, 990),
    (136, 1000, 288, 954),
    (336, 1365, 238, 1449),
    (1904, 1467, 1810, 1378),
    (1960, 1011, 2043, 1041),
]
# CD150256 EXIF gives 35 mm equivalent, full 36 mm sensor width.
FOCAL = 2200 * 35 / 36
FEET = {
    'east table N': (1073, 1161),
    'west table S': (584, 1025),
    'northern case': (1615, 1174),
    'west plinth N': (1428, 952),
    'west plinth S': (768, 954),
}


def vanishing():
    # Solve y = m*x + b in least squares for the measured segments.
    lines = [((v - y) / (u - x), y - (v - y) / (u - x) * x) for x, y, u, v in LINES]
    mean_m = sum(m for m, _ in lines) / len(lines)
    mean_b = sum(b for _, b in lines) / len(lines)
    vx = -sum((m - mean_m) * (b - mean_b) for m, b in lines) / sum((m - mean_m) ** 2 for m, _ in lines)
    return vx, mean_m * vx + mean_b


def estimate(west_foot=943, focal=FOCAL, height_px=118):
    vx, vy = vanishing()
    # The top of the long table is slightly above the front rail.
    # Extrapolate to the centre of N 402, somewhat behind the front foot.
    scale = height_px / .425
    top = (1161 - 869) / (1161 - vy)
    eye = (865 - vy) / (scale * (1 - top))

    def ground(x, y):
        return focal * eye / (y - vy), (x - vx) * eye / (y - vy)

    west, offset = ground(1098, west_foot)
    print(f'West base y {west_foot}, f {focal:.0f}, eye height {eye:.2f}, '
          f'tabletop {eye*top:.2f}, camera x {west:.2f}')
    for key, pixel in FEET.items():
        dist, lateral = ground(*pixel)
        print(key, round(west - dist, 2), round(4.94 + offset - lateral, 2))


if __name__ == '__main__':
    with (HERE / '644-audit.csv').open(encoding='utf-8-sig', newline='') as f:
        lintel, = [r for r in csv.DictReader(f) if r['馆藏号'] == 'N 402']
    assert lintel['尺寸'].startswith('Hauteur 42,5 cm · Largeur 77 cm')
    print('Estimated vanishing point', tuple(round(k, 1) for k in vanishing()))
    print('N 402 px/m, height and width', round(118/.425, 1), round(222/.77, 1))
    estimate()
    for sign in (-1, 1):
        estimate(west_foot=943 + sign * 10)
        estimate(focal=FOCAL * (1 + sign * .08))
        estimate(height_px=118 + sign * 4)


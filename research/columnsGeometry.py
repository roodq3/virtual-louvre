"""Reproduce image-space estimates for the display layout of gallery 645.

Use the 1482 x 750 photograph AE240817, not the 2018 installation with the vase.
The coordinates returned are relative to the camera's forward axis and the
centre of the octagon. No compass direction or wall position is assumed.
"""
import csv
from math import sqrt
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent

# Edges of receding stone bands, retained in pixels on the unscaled image.
LINES = [
    (1415, 586, 1151, 443),
    (176, 532, 1, 628),
    (180, 537, 0, 637),
    (20, 577, 181, 499),
    (1481, 517, 1387, 479),
    (1217, 454, 1322, 505),
    (1180, 547, 1272, 616),
    (1480, 523, 1312, 455),
    (1353, 520, 1464, 574),
]
# VI3 and VI4 stand along the back row. VI5 has a concealed foot.
# Record top and bottom of the bronze separately from the base.
FIGURES = {
    'VI3': ('cl010289624', 400, 219, 288, 429),
    'VI4': ('cl010258128', 1087, 233, 272, 429),
    'VI5': ('cl010258148', 746, 203, 276, None),
}
# x-values are pairs of symmetrical feet. Depth is estimated from the
# diagonal side, assuming equally spaced legs on a regular octagon.
FRONT = (594, 896, 652)
FLANK = (456, 1037, 576)


def horizon():
    fits = []
    for x, y, u, v in LINES:
        slope = (v-y)/(u-x)
        fits.append((slope, y-slope*x))
    vx = median((d-b)/(a-c) for a, b in fits for c, d in fits if a > 0 > c)
    vy = median(m*vx+b for m, b in fits)
    return vx, vy


def heights():
    with (HERE/'645-audit.csv').open(encoding='utf-8-sig', newline='') as f:
        rows = {r['ARK']: r for r in csv.DictReader(f)}
    measured = {}
    for key, (ark, _, _, _, _) in FIGURES.items():
        r = rows[ark]
        assert r['2025年6月位置'].endswith(', '+key)
        if key == 'VI4':
            assert 'Nîmes' in r['复核位置']
        else:
            assert r['复核位置'] == r['2025年6月位置']
        part = r['尺寸'].split(' · ')[0]
        assert part.startswith('Hauteur ') and part.endswith(' cm')
        measured[key] = float(part.split()[1].replace(',', '.'))/100
    return measured


def solve(front_y=FRONT[2], side_y=FLANK[2], edge_error=0):
    vx, vy = horizon()
    sizes = heights()
    scales = {key: (bottom-top+edge_error)/sizes[key]
              for key, (_, _, top, bottom, _) in FIGURES.items()}
    estimates = [(foot-vy)/scales[name] for name, (*_, foot) in FIGURES.items() if foot]
    eye = sum(estimates)/len(estimates)
    # With a level lens, horizontal ground distance / eye height is
    # pixel offset divided by the pixel distance below the horizon.
    near = (FRONT[1]-FRONT[0])*.5/(front_y-vy)
    wide = (FLANK[1]-FLANK[0])*.5/(side_y-vy)
    focal = (wide-near)/(1/(side_y-vy)-1/(front_y-vy))
    distance = eye*(focal/(front_y-vy)+wide)
    across = 2*wide*eye
    rim_height = eye*(front_y-427)/(front_y-vy)
    print(f'eye {eye:.2f} m, estimated focal length {focal:.0f} px, '
          f'across flats {across:.2f} m, rim height {rim_height:.2f} m')
    for key, (_, u, _, _, _) in FIGURES.items():
        scale = scales[key]
        print(key, 'right of axis', round((u-vx)/scale, 2),
              'beyond table centre', round(focal/scale-distance, 2))
    return wide / near


if __name__ == '__main__':
    print('Vanishing point', *(round(u, 2) for u in horizon()))
    ratio = solve()
    assert abs(ratio-1-sqrt(2)) < .18
    print('Sensitivity to placement of feet and limits of figures')
    for direction in (-1, 1):
        solve(FRONT[2]+4*direction, FLANK[2]-4*direction)
        solve(edge_error=3*direction)


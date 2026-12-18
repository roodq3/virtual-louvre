"""Approximate camera fit to AE240147. Only the two foreground cases and
the near face of the central case are constrained by their visible feet.
All pixel coordinates refer to a 1380 by 698 resampling. Display estimates
in metres, with X increasing east and Z south from the NW inside corner.
"""
import csv
from itertools import product
from math import sqrt
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent
W, L = (745.9 - 726.3) * 0.65, (324.5 - 275.3) * 0.65
# Rails, measured from north end to south end. Their convergence is
# independent of the choice of floor scale.
RAILS = [(279, 221, 411, 262), (279, 678, 413, 583),
         (1104, 217, 976, 261), (1104, 678, 976, 583)]
# Calibrate from the vertical edges of the relief in cabinet 39.
# Both endpoints are raised off the floor, so subtracting the floor
# horizon from their bottom edges would bias the focal length.
RELIEF = ((1020, 471, 522), (1149, 516, 585))
CABINETS = {40: (18, 279, 679, 221, 583), 39: (1104, 1369, 679, 218, 583),
            32: (565, 826, 501, 240, None)}


def horizon(cx):
    return median(y0 + (cx-x0) * (y1-y0) / (x1-x0) for x0, y0, x1, y1 in RAILS)


def lens(cx, first=0, last=0):
    a, b = RELIEF
    # Louvre record Cp 6346 / Cp 6348. Inverse projected scales, m/px.
    m0 = .355 / (a[2] - a[1] + first)
    m1 = .355 / (b[2] - b[1] + last)
    dx = (a[0]-cx)*m0 - (b[0]-cx)*m1
    return sqrt(1.795**2 - dx**2) / (m0-m1)


def floor_fit(cx, cy, focal, height, base, number):
    # Looking towards the centered doorway from the north. The principal
    # aisle appears very close to the optical axis in the photograph.
    x0, x1, y, roof, rear = CABINETS[number]
    m = height / (y - cy)
    centre = W/2 + (cx - (x0 + x1)/2) * m
    camera_z = L - focal*height/(base - cy)
    front = camera_z + focal*m
    back = None if rear is None else camera_z + focal*height/(rear - cy)
    return centre, front, back, (x1-x0)*m, (y-roof)*m


def evaluate():
    with (HERE/'663-audit.csv').open(encoding='utf-8-sig', newline='') as f:
        audit = {r['ARK']: r for r in csv.DictReader(f)}
    relief = audit['cl010277272']
    assert '35,5 cm' in relief['尺寸'] and '179,5 cm' in relief['尺寸']
    assert relief['复核位置'].endswith('Vitrine 39')
    assert '109 cm' in audit['cl010277325']['尺寸']
    assert '194 cm' in audit['cl010298046']['尺寸']
    assert len(audit) == 634
    cx = 694
    cy = horizon(cx)
    focal = lens(cx)
    # The 109 cm winged lion sits just behind the front glass.
    # The plinth and head span approx. 215 px. An additional 4 percent
    # allows for the setback relative to the front corners of the case.
    eye = (679-cy)*1.09/(215*1.04)
    print('Plan', round(W, 3), round(L, 3), 'm. Door centres from west',
          round((736.5-726.3)*.65, 3), round((743.3-726.3)*.65, 3))
    print('Horizon, focal length (px), eye (m)', *(round(v, 2) for v in (cy, focal, eye)))
    print('Photographic end wall span and plan span', round((953-448)*eye/(422-cy), 2), round(W, 2))
    print('Case   centre X, near Z, far Z, width, height   |   range of near Z')
    for number in CABINETS:
        row = floor_fit(cx, cy, focal, eye, 422, number)
        values = [floor_fit(cx, cy, lens(cx, d, e), eye, 422 + b, number)[1]
                  for d, e, b in product([-1, 1], [-1, 1], [-2, 2])]
        print(number, *(round(t, 2) if t is not None else '?' for t in row),
              '|', round(min(values), 2), round(max(values), 2))
        assert 0 < row[0] < W and 0 < row[1] < L
        if row[2]:
            assert row[1] < row[2] < L
    print('Spouses, pixels per metre from bed length and assembled height',
          round((770-622)/1.94, 2), round((425-336)/1.14, 2))


if __name__ == '__main__':
    evaluate()

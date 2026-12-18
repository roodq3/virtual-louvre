"""Recover the relative positions of three bases on the shelf of case 8.

The measured points refer to a 547 x 670 view of Commons image 81237104.
All output refers to the white shelf, not to the room or the glass frame.
Run python research/case642.py to verify the inputs and reproduce the estimates.
"""
import csv
from itertools import product
from pathlib import Path

import numpy as np

# Estimate of the white shelf outline starting from the lower left corner.
SHELF = np.array([[46, 648], [480, 648], [503, 544], [184, 546]])
UNIT = np.array([[0, 0], [1, 0], [1, 1], [0, 1]])
# Midpoints of the outer bases and point under the central support.
ITEMS = [
    ('cl010005704', 'N 443', 27.5, 210, 572),
    ('cl010008673', 'E 16277', 68.8, 323, 578),
    ('cl010008185', 'N 470', 35.1, 394, 609),
]


def projection(corners):
    """Solve the eight constraints of a planar projective transform."""
    matrix = []
    for (x, y), (u, v) in zip(corners, UNIT):
        matrix.extend([[x, y, 1, 0, 0, 0, -x*u, -y*u],
                       [0, 0, 0, x, y, 1, -x*v, -y*v]])
    return np.append(np.linalg.solve(matrix, UNIT.flatten()), 1).reshape(3, 3)


def apply(transform, points):
    result = np.column_stack((points, np.ones(len(points)))) @ transform.T
    return result[:, :2] / result[:, 2:]


def measure():
    with Path(__file__).with_name('642-audit.csv').open(encoding='utf-8-sig', newline='') as file:
        rows = {r['ARK']: r for r in csv.DictReader(file)
                if 'Salle 642' in r['复核位置'] and r['复核位置'].endswith(', Vitrine 8')}
    assert set(rows) == {item[0] for item in ITEMS}
    for ark, number, height, *_ in ITEMS:
        assert rows[ark]['馆藏号'] == number
        assert rows[ark]['尺寸'].replace(',', '.').startswith(f'Hauteur {height} cm')
    points = np.array([row[3:] for row in ITEMS])
    transform = projection(SHELF)
    assert np.allclose(apply(transform, SHELF), UNIT)
    nominal = apply(transform, points)
    # Sensitivity to the interpretation of shelf edges and supports. Vary
    # corners independently. Point ranges are computed separately per object.
    samples = []
    for offsets in product((-5, 5), repeat=8):
        transform = projection(SHELF + np.reshape(offsets, (4, 2)))
        for shift in product((-6, 6), repeat=2):
            samples.append(apply(transform, points + shift))
    low, high = np.min(samples, axis=0), np.max(samples, axis=0)
    for i, item in enumerate(ITEMS):
        print(item[1], nominal[i].round(3), low[i].round(3), high[i].round(3))
    assert np.all(low > 0) and np.all(high < 1)
    assert high[0, 0] < low[1, 0] and high[1, 0] < low[2, 0]
    assert high[2, 1] < low[:2, 1].min()


if __name__ == '__main__':
    measure()

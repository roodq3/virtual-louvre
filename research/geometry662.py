"""Measure the relative layout of Braque's three canvases in Room 662.

Image coordinates are relative to the museum's entire OO120677 photo,
resampled to 843 by 546, with the origin at top left. Camera roll,
foreshortening and cropping have not been removed. Left and right mean
in the photo. No compass direction follows from this comparison.
"""
import csv
from collections import Counter
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent
# Museum inventory, metres, and edges of the visible painted openings.
REGIONS = {
    'cl010065751': ('INV 20378', 2.12, 2.70, (28, 201, 145, 350)),
    'cl010065746': ('INV 20379', 5.05, 3.46, (295, 184, 563, 368)),
    'cl010065750': ('INV 20380', 2.07, 2.81, (721, 200, 832, 354)),
}
NORTH, SOUTH = 326.5, 337.5
WEST, EAST = 720.5, 745.9
UNIT = .65


def centre(bounds):
    left, top, right, bottom = bounds
    return (left + right) / 2, (top + bottom) / 2


def evaluate():
    with (HERE / '662-audit.csv').open(encoding='utf-8-sig', newline='') as f:
        audit = {r['ARK']: r for r in csv.DictReader(f)}
    no_case = {ark for ark, r in audit.items() if 'Vitrine' not in r['2025年6月位置']}
    assert no_case == REGIONS.keys()
    counts = Counter(int(r['2025年6月位置'].split('Vitrine ')[1])
                     for k, r in audit.items() if k not in no_case)
    assert [counts[i] for i in range(17, 26)] == [54, 20, 2, 7, 53, 18, 16, 56, 35]
    print('Map span (m)', round(UNIT*(EAST-WEST), 2), round(UNIT*(SOUTH-NORTH), 2))
    print('Axes from west (m)', round(UNIT*((720.5+725.9)/2-WEST), 3),
          round(UNIT*((734.3+738.7)/2-WEST), 3))
    assert {a for a, r in audit.items() if r['复核位置'] != r['2025年6月位置']} == {
        'cl010252955', 'cl010252988'
    }
    scales = []
    for ark, (inventory, width, height, rect) in REGIONS.items():
        assert audit[ark]['馆藏号'] == inventory
        for axis, dim in [('Hauteur', height), ('Largeur', width)]:
            assert axis + ' ' + str(dim).replace('.', ',') + ' m' in audit[ark]['尺寸']
        x, y, x2, y2 = rect
        scales.extend((width / (x2 - x), height / (y2 - y)))
    origin, _ = centre(REGIONS['cl010065746'][3])
    for inventory, _, _, rect in REGIONS.values():
        delta = centre(rect)[0] - origin
        offsets = [delta * scale for scale in scales]
        print(inventory, 'offset in camera frame (m)', round(median(offsets), 3),
              'range', round(min(offsets), 3), round(max(offsets), 3))
    print('Local scales (mm/px)', *(round(s * 1000, 3) for s in scales))
    print('Frieze span if extrapolated (m)', round((495 - 55) * median(scales), 3))


if __name__ == '__main__':
    evaluate()

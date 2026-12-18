"""Compare the relative heights in the foreground glass case, AD100376.

Use the 2200 x 1642 photograph at native resolution. Measurements refer
to figures without risers. This is a consistency test, not an installation
survey. Values of u are relative to the front glazing, not the shelf.
"""
import csv
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent
LEFT, RIGHT = 108, 1008
# ARK, number, estimated horizontal centre, crown and foot, height in cm.
FIGURES = [
    ('cl010009549', 'E 7692', 295, 820, 1061, 66),
    ('cl010006341', 'E 14276', 591, 961, 1093, 34.5),
    ('cl010006326', 'E 11201', 699, 948, 1096, 40),
    ('cl010007975', 'N 500', 892, 879, 1081, 53),
]


def compare():
    with (HERE/'643-audit.csv').open(encoding='utf-8-sig', newline='') as f:
        case = {r['ARK']: r for r in csv.DictReader(f) if r['复核位置'].endswith(', Vitrine 7')}
    assert len(case) == 7
    scales = []
    for ark, inv, u, top, foot, height in FIGURES:
        record = case[ark]
        assert record['馆藏号'] == inv
        assert record['复核位置'] == record['2025年6月位置']
        assert record['尺寸'].replace(',', '.').startswith(f'Hauteur {height} cm')
        assert LEFT < u < RIGHT
        scales.append((foot-top)/height)
    mid = median(scales)
    for (_, inv, x, _, _, _), px in zip(FIGURES, scales):
        print(inv, f'u={(x-LEFT)/(RIGHT-LEFT):.3f}, {px:.3f} px/cm, {px/mid-1:+.1%}')
    print('Apparent front width (cm)', round((RIGHT - LEFT)/mid))
    print('Remaining records', sorted(r['馆藏号'] for a, r in case.items()
                                      if a not in {v[0] for v in FIGURES}))


if __name__ == '__main__':
    compare()

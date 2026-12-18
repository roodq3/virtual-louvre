"""Recalculate two independent estimates in the local plane of the portrait.

The results are relative measurements only. The wall orientation and height
above the floor are not solved by this program. Use --write to refresh the CSV.
"""
from argparse import ArgumentParser
import csv
import io
from pathlib import Path

here = Path(__file__).resolve().parent
# Corners in TL, TR, BR, BL order. The upper edge of the portrait is cropped
# in 2023. Its four points use the projection of the *canvas*. In 2025
# they follow the *frame* visible in full, excluding the central cartouche.
references = [
    ('2023', '291808', 1.14, 1.465,
     [(545.747, -6.9508), (882.5667, -54.1828), (879.0911, 393.525), (551.0825, 357.4444)],
     [(359, 196), (359, 158), (359, 234), (343, 186), (375, 186)],
     [(278, 92), (425, 79), (421, 313), (281, 300)]),
    ('2025', '161319243', 1.31, 1.71,
     [(371, 215), (490, 263), (477, 535), (356, 571)],
     [(220, 407), (221, 356), (217, 454), (199, 385), (239, 385)],
     [(165, 245), (315, 283), (305, 532), (149, 565)])
]


def projection(points, width, height):
    """Solve a four-point homography by elimination with partial pivoting."""
    m = []
    for (x, y), (a, b) in zip(points, [(0, height), (width, height), (width, 0), (0, 0)]):
        m.append([x, y, 1, 0, 0, 0, -a*x, -a*y, a])
        m.append([0, 0, 0, x, y, 1, -b*x, -b*y, b])
    for i in range(8):
        pivot = max(range(i, 8), key=lambda j: abs(m[j][i]))
        m[pivot], m[i] = m[i], m[pivot]
        m[i] = [u/m[i][i] for u in m[i]]
        for j in range(8):
            if i != j:
                m[j] = [u-m[j][i]*v for u, v in zip(m[j], m[i])]
    a, b, c, d, e, f, g, h = [row[-1] for row in m]

    def transform(pair):
        x, y = pair
        k = g*x + h*y + 1
        return (a*x+b*y+c)/k - width/2, (d*x+e*y+f)/k - height/2

    return transform


def check(write):
    out = io.StringIO(newline='')
    rows = csv.writer(out)
    rows.writerow('照片年,照片,基准,纪念物中心横距米,纪念物中心高差米,推算器高厘米,推算宽厘米,高度差厘米,宽度差厘米,小框宽米,小框高米'.split(','))
    for year, name, width, height, corners, obj, frame in references:
        point = projection(corners, width, height)
        (x, y), top, bottom, left, right = map(point, obj)
        a, b, c, d = map(point, frame)
        h = (top[1] - bottom[1])*100
        w = (right[0] - left[0])*100
        fw = (b[0] + c[0] - a[0] - d[0])/2
        fh = (a[1] + b[1] - c[1] - d[1])/2
        assert x < 0 and abs(h-36) < 2 and abs(w-19.7) < 3
        values = [round(u, 3) for u in (x, y, h, w, h-36, w-19.7, fw, fh)]
        rows.writerow([year, name, '画芯' if year == '2023' else '完整画框', *values])
        print(year, name, values)
    file = here / '621-wall.csv'
    data = out.getvalue().encode('utf-8-sig')
    if write:
        file.write_bytes(data)
    else:
        assert file.read_bytes() == data


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--write', action='store_true')
    check(parser.parse_args().write)

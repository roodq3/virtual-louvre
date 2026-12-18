"""Compare the west display wall in rooms 621 and 616 with the museum plan.

The picture planes stand proud of the wall. Treat all the resulting values
as estimates, not as instructions to cut into either connecting doorway.
"""
import csv
import io
import json
import math
from pathlib import Path
import sys

from luynesWall import references, projection

here = Path(__file__).resolve().parent
measurements = [
    (0, '通往616的北门框下端', (228, 478)),
    (0, '同一门框在画面中部', (233, 303)),
    (0, '同一门框在画面上缘', (232, 15)),
    (1, '北侧内角地面', (484, 678)),
    (1, '北侧内角画心高度附近', (486, 400)),
    (1, '白色檐口下缘与内角', (487, 164)),
    (1, '白色檐口上方暗线', (490, 99)),
    (1, '檐口下缘近画框左侧', (351, 75)),
    (1, '檐口下缘近挂线', (282, 29)),
]


def calculate():
    data = json.loads((here.parent / 'src/core/levels.json').read_text())['1']
    zone = next(z for z in data['zones'] if z['id'] == '291808')
    assert zone['n'] == '621'
    edges = list(zip(zone['poly'][0][::2], zone['poly'][0][1::2]))
    a, b = edges[:2]
    assert a == (844.3, 143.3) and b == (844.3, 149.7)
    mapped = math.dist(a, b) * 0.65
    functions = [projection(r[4], *r[2:4]) for r in references]
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(['照片', '参照点', '像素横坐标', '像素纵坐标', '相对肖像横距米', '相对肖像高差米'])
    result = []
    for number, label, point in measurements:
        xy = functions[number](point)
        result.append(xy)
        writer.writerow([references[number][1], label, *point, *(round(v, 3) for v in xy)])
    low = result[5][0] - result[2][0]
    high = result[3][0] - result[0][0]
    print('621 · map edge %.2f m · estimated visible span %.2f–%.2f m' % (mapped, low, high))
    print('centre above floor %.2f / %.2f m · cornice %.2f–%.2f m' % (
        -result[0][1], -result[3][1], result[5][1]-result[0][1], result[5][1]-result[3][1]))
    output = here / '621-envelope.csv'
    if '--write' in sys.argv:
        output.write_bytes(out.getvalue().encode('utf-8-sig'))
    assert output.read_bytes() == out.getvalue().encode('utf-8-sig')


if __name__ == '__main__':
    calculate()

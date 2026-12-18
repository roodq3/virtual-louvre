"""Transfer the reconstructed vitrine widths to the 2014 front plate.
Full pixels at top of glass. Positive x is east, with 0 at the passage.
No assumption about the inaccessible north wall or the threshold depth.
"""
from pathlib import Path
from csv import reader, writer
from io import StringIO
import sys

here = Path(__file__).parent


def get(key):
    with (here / f'617-{key}.csv').open(encoding='utf-8-sig') as f:
        rows = list(reader(f))
    assert len(rows) == 4
    return [dict(zip(rows[0], map(float, row))) for row in rows[1:]]


def spans():
    yield ['像距像素', '一号柜尺度像素每米', '二号柜尺度像素每米',
           '南门净宽米', '南门净高米', '一号柜中线向东米', '二号柜中线向西米',
           '南面两柜外沿间距米', '东墙距中线米', '西墙距中线米',
           '估计过道宽米', '含侧室全宽米']
    for east, west in zip(get('carlin-focus'), get('passage-focus')):
        assert east['像距像素'] == west['像距像素']
        k1 = 265/east['柜一宽米']
        k2 = 263/west['柜二宽米']
        mid = (k1+k2)/2
        # Same-plane interpolation between cabinets, not the commode faces.
        inner = (660-292)/mid
        total = east['柜一宽米'] + inner + west['柜二宽米']
        left = (474.5-292)/mid + east['柜一宽米']/2
        right = (660-474.5)/mid + west['柜二宽米']/2
        a = left + east['柜一宽米']/2 + east['柜一起点米']-east['外沿深米']
        b = right + west['柜二宽米']/2 + west['柜二起点米']-west['外沿深米']
        yield [round(v, 4) for v in [east['像距像素'], k1, k2, 231/mid,
               443/mid, left, right, total, a, b, a+b, a+b+east['外沿深米']+west['外沿深米']]]


if __name__ == '__main__':
    target = here / '617-span.csv'
    out = StringIO(newline='')
    writer(out).writerows(spans())
    print(out.getvalue())
    data = out.getvalue().encode('utf-8-sig')
    if '--write' in sys.argv:
        target.write_bytes(data)
    assert target.read_bytes() == data


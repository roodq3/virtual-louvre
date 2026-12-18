"""Rectify the east wall using two installation photographs and the cabinets.
The coordinates follow the photograph from the west doorway. Metres south
of the north wall, metres up and metres west of the east wall, respectively.
"""
import csv
import io
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares
from fitLouisXV614 import rotation

F = 6.1 * 1920 / (.293 * 25.4)


def controls(p):
    # Dimensions taken from OA 10471/72 and MR 292. Unseen corners
    # are omitted. Control points use the 1920 x 1440 Commons thumbnails.
    a, b, c, h, w, k, door, dw, dh = p[14:]
    return [
        ('东北角檐下', [0, k, 0], [1180, 382], None, 4),
        ('东南角檐下', [w, k, 0], None, [634, 310], 4),
        ('OA 10472 左上', [a-1.03, 1.17, .588], [1197, 856], None, 4),
        ('OA 10472 右上', [a+1.03, 1.17, .588], [1413, 858], None, 4),
        ('OA 10471 左上', [b-1.03, 1.17, .588], [1513, 860], None, 4),
        ('OA 10471 右上', [b+1.03, 1.17, .588], [1787, 862], [356, 787], 5),
        ('OA 10471 右下', [b+1.03, 0, .588], [1786, 1014], None, 4),
        ('OA 10471 中线', [b, 1.17, .588], [1642, 860], [231, 790], 5),
        ('MR 292 脚下', [c, h, .36], [1466, 830], [37, 760], 6),
        ('MR 292 盔顶', [c, h+1.445, .36], [1459, 668], [37, 578], 7),
        ('东门框左上', [door-dw/2, dh, .05], [1798, 564], [364, 519], 3),
        ('东门框右上', [door+dw/2, dh, .05], None, [594, 537], 3),
        ('东门框左下', [door-dw/2, 0, .05], [1814, 1004], None, 5),
    ]


def project(camera, point):
    x, y, z = rotation(*camera[3:6]) @ (np.array(point) - camera[:3])
    return np.array([960, 720]) + camera[6] * np.array([x,y]) / z


def unproject(camera, coord, d):
    v = rotation(*camera[3:6]).T @ np.r_[np.array(coord)-[960,720],camera[6]]
    return camera[:3] + v * ((d-camera[2]) / v[2])


def errors(p):
    for label, point, u, v, sigma in controls(p):
        for cam, xy in [(p[:7], u), (p[7:14], v)]:
            if xy:
                yield from (project(cam, point) - xy) / sigma
    for base in (0,7):
        yield (p[base+1]-1.6)/.2
        yield max(0, p[base+2]-14.4)/.16
        yield (p[base+5])/.025
        yield (p[base+6]-F)/35
    # Rough readings from the independent 2021 frontal view. Deliberately
    # allow for skirting, unknown cabinet clearance and the schematic plan.
    for value, estimate, uncertainty in zip(p[14:],
            [1.42,4.1,2.78,1.4,8.13,5.83,6.60,2.23,3.5],
            [.12,.4,.3,.18,.42,.27,.23,.13,.15]):
        yield (value-estimate)/uncertainty


def fit():
    start=[5,1.6,13,-.50,-.04,0,F, 3,1.6,13,.55,-.04,0,F,
           1.42,4.1,2.78,1.4,8.13,5.83,6.60,2.23,3.5]
    return least_squares(lambda p: list(errors(p)),start).x


# Independent bounding boxes. Coordinates are measured on the 1920px
# thumbnails. Record the entire MNE 563 and 542 plaques, not artificial
# rectangles added across the fracture.
reliefs = [
    ('MNE 547', .88, .51, .105, [1245,675,1330,726], None),
    ('MNE 577', .65, .65, .09, [1322,645,1406,722], None),
    ('MNE 542', 1.55, .32, .055, [1244,730,1406,767], None),
    ('MNE 562', .93, .555, .13, [1543,623,1662,697], [119,551,245,621]),
    ('MNE 552', .57, .54, .09, [1670,618,1747,689], [249,560,321,625]),
    ('MNE 563', 1.39, .49, .10, [1560,696,1735,759], [134,626,311,690]),
]


def rectangle(camera, box, depth):
    left, top, right, bottom = box
    a, b, c, d = np.array([
        unproject(camera, point, depth)[:2]
        for point in ((left,top),(right,top),(right,bottom),(left,bottom))
    ])
    mid = (a+b+c+d)/4
    return np.r_[mid, ((b+c-a-d)/2)[0], ((a+b-c-d)/2)[1]]


def analyse(p):
    tables = {}
    control = [['照片','标志','沿墙向南米','离地米','离东墙米','读数横','读数纵','横向差像素','纵向差像素']]
    residual = []
    for label, point, u, v, sigma in controls(p):
        for photo, cam, xy in [('80288814',p[:7],u), ('80288884',p[7:14],v)]:
            if not xy:
                continue
            delta = project(cam, point) - xy
            control.append([photo,label,*point,*xy,*delta])
            residual.append(np.linalg.norm(delta))
    tables['east'] = control
    print(len(residual), 'marks. Reprojection RMS %.2f px, maximum %.2f px' %
          (np.sqrt(np.mean(np.square(residual))), max(residual)))
    print('Wall %.3f cornice %.3f door centre %.3f width %.3f lintel %.3f' % tuple(p[18:]))
    print('Two cabinets and statue',p[14:17].round(3))
    table = [['候选号','照片','边框左上右下','假定离墙米','中心向南米','中心离地米',
              '测算宽米','测算高米','参照宽米','参照高米','宽差米','高差米','双视图中心差米']]
    for name, width, height, depth, u, v in reliefs:
        a = rectangle(p[:7],u,depth)
        b = rectangle(p[7:14],v,depth) if v else None
        drift = np.linalg.norm((a-b)[:2]) if v else ''
        for key,xy,box in [('80288814',u,a),('80288884',v,b)]:
            if not xy:
                continue
            table.append([name,key,' '.join(map(str,xy)),depth,*box,width,height,
                          box[2]-width,box[3]-height,drift])
        print(name,a.round(3),None if b is None else b.round(3),drift)
    tables['reliefs']=table
    return tables


def verify_measurements():
    import re
    from piranesi616 import read
    records = read('audit')
    for inv, width, height, depth, _, _ in reliefs:
        rows = [a for a in records if a['馆藏号'] == inv]
        assert len(rows) == (2 if inv in {'MNE 542','MNE 563'} else 1)
        def readings(key):
            return [float(re.search(key+r' ([0-9,]+) cm',r['尺寸'])[1].replace(',', '.')) / 100
                    for r in rows]
        assert max(readings('Hauteur')) == height
        assert max(readings('Longueur' if len(rows) == 2 else 'Largeur')) == width
        if len(rows) == 1:
            assert readings('(?:Epaisseur|Profondeur)')[0] == depth
        if inv == 'MNE 542':
            assert all('Nîmes' in r['复核位置'] for r in rows)
        else:
            assert all('Salle 616' in r['复核位置'] for r in rows)


def write_or_check(name, table, write):
    out = io.StringIO()
    csv.writer(out).writerows([
        [f'{v:.4f}' if isinstance(v, (float, np.floating)) else v for v in row]
        for row in table
    ])
    data = out.getvalue().encode('utf-8-sig')
    path = Path(__file__).with_name(f'616-{name}.csv')
    if write:
        path.write_bytes(data)
    if path.read_bytes() != data:
        raise ValueError(f'Different solution in {name}')


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    verify_measurements()
    solution = fit()
    tables = analyse(solution)
    assert len(tables['east']) == 19 and len(tables['reliefs']) == 10
    assert 8 < solution[18] < 8.25
    assert all(np.linalg.norm(row[-2:]) < 7 for row in tables['east'][1:])
    assert all(row[-1] < .04 for row in tables['reliefs'][1:] if row[-1] != '')
    for name, rows in tables.items():
        write_or_check(name, rows, args.write)


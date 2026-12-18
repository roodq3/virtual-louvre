"""Cross-check the west opening and second case of 617 with an oblique photo.
The origin is below OA 9389. Positive x is north, positive z east.
No dimensions of the east opening are used in this fit.
"""
import argparse
import numpy as np
from scipy.optimize import least_squares

import fitLeleu617 as wall


def marks(p, height):
    (opening, width, lip, depth, reveal, south, edge, span, step,
     top, side, end, clock, base, mount, centre, level, near) = p[6:]
    yield '挂毯左上', (-1.37, height+3.26, 0), (626, 167), 4
    yield '挂毯左下', (-1.37, height, 0), (628, 451), 4
    yield '挂毯上饰中心', (0, height+2.90, 0), (748, None), 7
    yield '长沙发左端', (-.83, 1.003, .18), (668, 444), 6
    left = opening - width/2
    right = opening + width/2
    yield '外沿左下', (left, 0, depth), (571, 641), 3
    yield '外沿右下', (right, 0, depth), (815, 676), 3
    yield '外沿左上', (left, lip, depth), (574, 132), 3
    yield '外沿右上', (right, lip, depth), (813, 100), 3
    yield '里口左下', (left, 0, depth-reveal), (601, 614), 3
    yield '里口左上', (left, lip, depth-reveal), (601, 158), 3
    yield '过道西南墙脚', (-south, 0, depth), (439, 622), 6
    yield '二号柜玻璃右上', (-south, top, edge), (405, 151), 4
    yield '二号柜玻璃右下', (-south, step, edge), (403, 618), 4
    yield '二号柜玻璃左上', (-south, top, edge+span), (198, 41), 4
    yield '二号柜玻璃右下墙脚', (-south, 0, edge), (403, 645), 9
    yield '斗柜右脚', (-side, step, end+.045), (330, 633), 5
    yield '斗柜右角', (-side, step+.873, end), (338, 495), 4
    # The other front corner is masked. Use two points on the visible
    # edge of the same top rather than pretending to know its full length.
    yield '斗柜左截面', (-side, step+.873, level), (196, 521), 6
    yield '壁钟顶', (-mount, base+.82, clock), (223, 193), 4
    yield '壁钟底', (-mount, base, clock), (211, 332), 5
    yield '右灯上', (-mount+.155, centre+.27, near), (328, 289), 8
    yield '右灯下', (-mount+.155, centre-.27, near), (326, 369), 8


def observations(p, height, f):
    for label, xyz, obs, weight in marks(p, height):
        read = np.array([np.nan if t is None else t for t in obs])
        err = wall.project(p[:6], xyz, f) - read
        yield label, xyz, read, err, weight


def loss(p, height, f):
    for *_, err, weight in observations(p, height, f):
        yield from err[np.isfinite(err)] / weight
    # Weak support for a horizontal axis and centred opening.
    yield p[5]/.035
    yield p[6]/.21
    yield (p[9]-4.18)/.65
    yield (p[14]-.135)/.07
    yield (p[15]-p[8])/.25
    # A case encloses OA 9589 (depth 59.2 cm) and the glass
    # stands in front of it. Clock near the centre of the back panel.
    yield (p[20]-p[16]-.62)/.046
    yield min(0, p[20]-p[16]-.538)/.008
    yield (p[23]-p[12]-.115)/.063
    yield min(0, p[23]-p[12])/.006
    yield (p[16]-p[11]-.22)/.09
    yield (p[17]+.6275-p[18])/.06
    yield (p[12]+.5*p[13]-p[18])/.07


def solve(f):
    height = wall.solve(f)[18]
    p = [1.48, 1.67, 9.25, -.45, -.02, 0,
         0, 1.56, 3.45, 4.15, .7, 1.67, 4.55, 1.94, .13,
         3.19, 1.89, 4.96, 5.54, 1.78, 2.48, 2., 6.02, 4.76]
    fit = least_squares(lambda p: list(loss(p, height, f)), p, loss='soft_l1')
    assert fit.success
    return fit.x, height


def digits(row):
    return ['' if np.isnan(i) else round(float(i), 4) for i in row]


def main(write):
    points = [['照片', '标志', '横米', '高米', '离墙米', '读数横', '读数纵', '残差横', '残差纵', '像素权重分母']]
    geometry = [['像距像素', '相机横米', '相机高米', '相机离墙米', '方位弧度', '仰角弧度', '滚转弧度',
                 '观察口宽米', '观察口高米', '外沿深米', '里口深米', '过道轴至南墙米',
                 '柜二起点米', '柜二宽米', '柜二底板高米', '柜二上沿高米', '最大单轴残差像素']]
    for factor in [.94, 1., 1.06]:
        f = wall.focus * factor
        p, height = solve(f)
        errors = []
        for name, xyz, read, err, weight in observations(p, height, f):
            errors.extend(abs(err[np.isfinite(err)]))
            if factor == 1:
                points.append(['80289223', name, *digits(xyz), *digits(read), *digits(err), weight])
        geometry.append(digits([f, *p[:6], p[7], p[8], p[9], p[9]-p[10], *p[11:16], max(errors)]))
        print(geometry[-1])
    wall.export('passage', points, write)
    wall.export('passage-focus', geometry, write)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    main(parser.parse_args().write)


"""Cross-check furnishing positions in two historic views of room 601.

This does not write scene coordinates. Every depth is expressed relative to
the visible tapestry, never by treating its wall as the furniture plane.
"""
from argparse import ArgumentParser
import re

import numpy as np
from scipy.optimize import least_squares
from cressent604 import table, export
from royalDepth601 import fit, camera

CATALOGUE = {row['馆藏号']: row['尺寸'] for row in table('601-audit.csv')}
PAIR = 'MR 2845 | MR 2846'
SECOND = 'OA 12441 1 | OA 12441 2'


def metres(key, field):
    row = CATALOGUE[key.split(' | ')[0]]
    number = re.search(field + r' ([\d,]+) cm', row)[1]
    return float(number.replace(',', '.')) / 100


def positions(p):
    depth, focal, x, y, z = p[:5]
    entries = []

    def record(name, side, number, xpos, height, distance, image_error=None):
        entries.append([name, side, number, xpos, height, distance, image_error])

    record('独立玻璃柜内的箱心', 'B', 'MS 159', x, y, z)
    for i, side in enumerate(['A', 'B']):
        view = p[5+12*i:17+12*i]
        project, lift, origin = camera(i, view, depth, focal)
        name = 'OA 5703' if i == 0 else 'GMTT 95 1'
        half_width = metres(name, 'Longueur') / 2
        record('挂毯顶边中点', side, name, origin[0] + (2*i-1)*half_width, origin[1], 0)
        ids = ['MR 1084', 'MR 1087'] if i == 0 else ['MR 1088 | MR 1089']*2
        for j, item in enumerate(ids):
            xx, deviation = view[8+2*j:10+2*j]
            record('左右'[j] + '侧柱脚', side, item, xx, 0, deviation)

        def world(xx, h, dist):
            return [xx, h, depth - dist if i == 0 else dist]

        if i == 0:
            for textile, pixels in [
                    ('OA 11940', [(108, 84), (268, 131), (250, 515), (96, 525)]),
                    ('OA 11941', [(570, 240), (627, 256), (629, 486), (571, 487)])]:
                centre = np.mean([lift(px, 2, depth) for px in pixels], axis=0)
                record('侧幅中心', side, textile, centre[0], centre[1], 0)
            urns = [
                ('左', PAIR, (284, 625), (289, 487), (290, 435), .39, 1.33),
                ('中', 'OA 9213', (463, 590), (463, 497), (462, 452), .42, 1.1),
                ('右', PAIR, (588, 566), (587, 475), (588, 438), .39, 1.28),
            ]
        else:
            # The ground contact is estimated between the feet. The near
            # edge of the right-hand plinth runs out of the photograph.
            urns = [
                ('左', SECOND, (222, 620), (222, 606), (221, 562), 1.24, .19),
                ('右', SECOND, (735, 710), (735, 687), (732, 610), 1.44, .18),
            ]
        for direction, item, foot, bottom, top, guess, level in urns:
            h = metres(item, 'Hauteur')
            key = item.split(' | ')[0]
            minimum = metres(key, 'Profondeur')/2 if key.startswith('OA 124') else .26
            if key == 'OA 9213':
                minimum = metres(item, 'Diamètre')/2

            def residual(v):
                xx, dist, stand = v
                image = project([world(xx, a, dist) for a in [0, stand, stand+h]])
                delta = (image - [foot, bottom, top]).flatten()
                return [*delta, (dist-guess)/.07, (stand-level)/.065]

            initial = [lift(foot, 1, 0)[0], guess, level]
            result = least_squares(residual, initial, bounds=([0, minimum, 0], [15, 3, 2]))
            assert result.success
            xx, distance, stand = result.x
            rms = np.sqrt(np.mean(result.fun[:6]**2))
            record(direction + '侧盖瓶底' if direction != '中' else '中间盖瓶底',
                   side, item, xx, stand, distance, rms)

        if i == 1:
            # The table has a circular top. The gilt bronze is centred on it.
            radius = metres('OA 6626', 'Diamètre') / 2
            height = metres('OA 6626', 'Hauteur')
            phase = np.linspace(0, 2*np.pi, 72, endpoint=False)
            circle = radius * np.stack([np.cos(phase), np.zeros_like(phase), np.sin(phase)], axis=1)

            def disc(v):
                xx, dist = v
                top = project(circle + world(xx, height, dist))
                centre, floor, head = project([world(xx, h, dist) for h in
                                               [height, 0, height + metres('MR 3262', 'Hauteur')]])
                return [*(centre - [421, 562]), *(floor - [424, 638]),
                        top[:, 0].min()-357, top[:, 0].max()-489, head[1]-454]

            result = least_squares(disc, [7, 1.02], bounds=([0, radius], [15, 3]))
            assert result.success
            xx, distance = result.x
            rms = np.sqrt(np.mean(result.fun**2))
            record('圆桌台面中心', side, 'OA 6626', xx, height, distance, rms)
            record('群像底座', side, 'MR 3262', xx, height, distance, rms)

            # The two gold landscape scenes differ. The central lock plate,
            # hinged right face and pine branches match the right cabinet.
            width = metres('OA 5474', 'Largeur')
            height = metres('OA 5474', 'Hauteur')
            span = metres('OA 5474', 'Profondeur')

            def cabinet(v):
                xx, dist = v
                corners = [world(xx+side*width/2, height, dist+front*span/2)
                           for side, front in [(-1, 1), (1, 1), (1, -1)]]
                pixels = project([*corners, world(xx, 0, dist)])
                return (pixels - [[573, 534], [662, 535], [680, 533], [630, 650]]).flatten()

            result = least_squares(cabinet, [9, .5], bounds=([0, span/2], [15, 3]))
            assert result.success
            xx, distance = result.x
            record('右侧漆柜底', side, 'OA 5474', xx, 0, distance, np.sqrt(np.mean(result.fun**2)))
    return entries


def main(write):
    cases = [positions(fit(**kw)) for kw in [
        {}, {'height': 5.07}, {'plinth': .44}, {'lock_focal': True},
    ]]
    rows = [['部位', '照片', '候选馆藏号', '横坐标米', '高度米', '距本墙挂毯米',
             '横坐标下限米', '横坐标上限米', '距离下限米', '距离上限米', '局部投影均方根差像素']]
    for variants in zip(*cases, strict=True):
        name, side, key, x, y, d, error = variants[0]
        assert all(row[:3] == [name, side, key] for row in variants)
        xx, dd = [np.array([row[j] for row in variants]) for j in [3, 5]]
        assert 0 < x < 15.08 and y >= 0 and d >= 0
        values = [x, y, d, xx.min(), xx.max(), dd.min(), dd.max()]
        rows.append([name, side, key, *[f'{v:.3f}' for v in values],
                     '' if error is None else f'{error:.2f}'])
    export('601-furniture.csv', rows, write)
    print('601. Checked', len(rows)-1, 'objects across four camera and scale assumptions.')


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--write', action='store_true')
    main(parser.parse_args().write)

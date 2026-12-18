"""Room 1_117. Plan in Louvre map units, dimensions below in metres.

Only the plan polygon and the two catalogue measurements are inputs.
Reading the case width from AE240023 assumes a parallel image plane.
The figure is set behind the front glass, so this is a check on scale,
not a survey or a photogrammetric camera solution.
"""
from math import isclose

PLAN_UNIT = 0.65
WEST, EAST = 720.5, 740.9
NORTH, SOUTH = 342.1, 370.9
WEST_PASSAGE_END = 347.1
HENRI_RETURN = 726.1

# AE240023 displayed at 1380 x 698. Ariadne S 5916 and case 3.
HEIGHT, WIDTH = .61, .58
FIGURE_Y = 491 - 300
FIGURE_X = 434 - 249
CASE_X = 463 - 138
CASE_WIDTH = .979
# The Hallé canvas, INV 5270, with and without accessories.
CANVAS = (7.0, 3.2)
FRAME = (7.315, 3.46)


def plan(scale):
    return tuple(q * scale for q in (
        EAST - WEST, SOUTH - NORTH,
        (WEST_PASSAGE_END - NORTH) / 2, (HENRI_RETURN - WEST) / 2,
    ))


def check():
    span = plan(PLAN_UNIT)
    assert all(isclose(x, y) for x, y in zip(span, (13.26, 18.72, 1.625, 1.82)))
    print('Width, length, cross axis, north axis (m)', *(round(v, 3) for v in span))
    for scale in (.62, .68):
        print('Scale sensitivity only', scale, *(round(v, 3) for v in plan(scale)))
    for mpx in (HEIGHT / FIGURE_Y, WIDTH / FIGURE_X):
        estimate = mpx * CASE_X
        print('Apparent case frontage (m)', round(estimate, 3),
              'difference from model (m)', round(estimate - CASE_WIDTH, 3))
    print('Frame on each side, top/bottom (m)',
          *(round((b - a) / 2, 4) for a, b in zip(CANVAS, FRAME)))


if __name__ == '__main__':
    check()

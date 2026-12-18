"""Check the projected west elevation using Salle-650-01, resized to
976 x 850. These estimates belong to the study, never to a museum record.
The 2024 axial view and the 2025 oblique view show the large doors open.
"""
from statistics import median

# A nearly centred single-point perspective. Side edges of the parquet,
# panels and door heads extrapolate to the axis measured on the rear door.
LINES = [
    (0, 798, 181, 688), (718, 641, 966, 781), (804, 698, 958, 788),
    (800, 370, 965, 303), (736, 406, 778, 389), (214, 445, 251, 451),
    (212, 382, 252, 398), (194, 0, 269, 130), (710, 152, 809, 0),
]
VX = 493
VY = median(y+(VX-x)*(b-y)/(a-x) for x, y, a, b in LINES)
GROUND = 641
SPAN = 718-269
PLAN_FACTOR = .65
AXIS = (342.1+347.1)/2
LENGTH = (751.5-742.5)*PLAN_FACTOR


def project(camera):
    scale = camera/(GROUND-VY)
    return {
        'span': SPAN*scale, 'door': (582-404)*scale,
        'soffit': (GROUND-261)*scale, 'ceiling': (GROUND-95)*scale,
        'sill': (GROUND-538)*scale, 'upper': (GROUND-294)*scale,
    }


if __name__ == '__main__':
    print('Door axis in plan, internal length, vanishing point', AXIS, LENGTH, VX, VY)
    for eye in (1.50, 1.65, 1.80):
        print(eye, {key: round(n, 2) for key, n in project(eye).items()})
    assert abs(project(1.65)['span']-8.30*PLAN_FACTOR) < .25
    assert abs(project(1.65)['door']-2.1) < .12
    assert abs(project(1.65)['soffit']-4.54) < .23
    assert abs(project(1.65)['ceiling']-6.29) < .38


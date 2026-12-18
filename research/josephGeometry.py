"""Estimate display positions from AD100376. Units are metres and pixels.

The coordinate origin is the northwest inside corner. X increases east,
Z south. See case643.py for scale evidence. Read the original photograph
at native resolution, then rescale only the observed segment coordinates.
Requires NumPy, OpenCV and SciPy.
"""
from pathlib import Path

import cv2
import numpy as np
from scipy.optimize import least_squares

PHOTO = Path(__file__).resolve().parents[1] / 'public/rooms/joseph643.jpg'
POINTS = {
    'corner': (1017., 597.),
    'case 7 SE': (53., 793.),
    'case 7 NE': (552., 838.),
    'case 7 SW': (158., 744.),
    'small': (915., 684.),
    'far small': (849., 607.),
}


def orientation(params):
    """Return mutually orthogonal camera directions and a pixel ray function."""
    vx, vy, focal, roll, k = params

    def unit(q):
        return q / np.linalg.norm(q)

    west = unit(np.array([vx - 590, vy - 440, focal]))
    north = unit(np.array([1., roll, -(west[0] + roll * west[1]) / west[2]]))
    down = np.cross(west, north)

    def ray(x, y):
        v = np.array([x - 590, y - 440])
        xy = v * (1 + k * np.sum(v * v, axis=0) / 400000)
        return np.array([*xy, np.full_like(x, focal)]).T

    return west, north, down, ray


def fit():
    im = cv2.imread(str(PHOTO), cv2.IMREAD_GRAYSCALE)
    assert im is not None and im.shape == (1642, 2200)
    a = cv2.createLineSegmentDetector().detect(im)[0].reshape(-1, 4) * (1180 / im.shape[1])
    length = np.linalg.norm(a[:, :2] - a[:, 2:], axis=1)
    x, y, u, v, length = np.column_stack([a, length])[np.argsort(-length)].T
    s = (v - y) / (u - x + 1e-12)
    mx, my = (u + x) / 2, (v + y) / 2
    # Approximate directions of shelf edges, verticals and receding edges.
    transverse = (length >= 46) & (abs(s) < .09) & (abs(s - (my - 480) / (mx + 5400)) < .045)
    vertical = (length >= 65) & (abs(s) > 16)
    receding = (length >= 36) & (abs(s) > .10) & (abs(s) < 2.1) & (abs(my - 480 - s * (mx - 745)) < 35)

    def residual(params):
        west, north, down, ray = orientation(params)
        perp = np.cross(ray(x, y), ray(u, v))
        perp /= np.linalg.norm(perp, axis=1)[:, None]
        groups = [(transverse, north), (vertical, down), (receding, west)]
        return np.concatenate([(perp[q] @ axis) * np.minimum(length[q], 330) for q, axis in groups])

    return least_squares(residual, [745., 480., 940., .013, 0.], loss='soft_l1', f_scale=.45,
                         bounds=([660, 425, 550, -.07, -.12], [820, 565, 1350, .08, .1])).x


def reconstruct(params, door_y=591., length=2.4):
    west, north, down, ray = orientation(params)

    def floor(pixel):
        vec = ray(*pixel)
        return np.array([vec @ west, vec @ north]) / (vec @ down)

    near = floor(POINTS['case 7 SE'])
    right = floor(POINTS['case 7 NE'])
    eye = length / (right[1] - near[1])
    camera = floor((694., door_y)) * eye + [0, 4.94]
    result = {name: camera - floor(point) * eye for name, point in POINTS.items()}
    center = (result['case 7 NE'] + result['case 7 SW']) / 2
    print('Door y, span, eye, camera XZ, case 7 centre', door_y, length, round(eye, 3),
          camera.round(2), center.round(2))
    return result


if __name__ == '__main__':
    cv2.setNumThreads(1)
    params = fit()
    print('West vanishing point, focal length, roll, distortion', params.round(4))
    for key, pos in reconstruct(params).items():
        print(key, pos.round(3))
    for dy in (-9, 9):
        reconstruct(params, door_y=591 + dy)
    for span in (2.15, 2.65):
        reconstruct(params, length=span)


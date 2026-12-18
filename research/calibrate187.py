"""Fit the three cases in the Louvre's _MG_7455.jpg. Requires SciPy.

Coordinates in the image are pixels at 860 x 573. The focal length prior
is 24 mm on a 36 mm wide sensor. The camera is levelled for this fit.
Each centre line is subsequently intersected in src/rooms/islam/islamStudies.js.
"""

from math import sin, cos
from scipy.optimize import least_squares


def residuals(parameters, eye, report=False):
    focal, horizon, yaw, length, depth, height, ledge, x, z, x1, z1, x2, z2 = parameters
    # Soft constraints. Neither vitrine dimensions nor camera height are known.
    errors = [
        (focal - 573) / 32, (horizon - 263) / 27, (ledge - 1.0) / 0.10,
        (height - 2.45) / 0.17, (depth - 0.74) / 0.12,
    ]

    def sample(a, b, y, u, v, sigma=5):
        distance = a * cos(yaw) - b * sin(yaw)
        horizontal = a * sin(yaw) + b * cos(yaw)
        col = 430 + focal * horizontal / distance
        row = horizon + focal * (eye - y) / distance
        if report:
            print(f'{u:3} {v:3}   {col:6.1f} {row:6.1f}   {col-u:+5.1f} {row-v:+5.1f}')
        errors.extend([(col-u) / sigma, (row-v) / sigma])

    # Nearest case. Reflections obscure both ends of the lit shelf.
    for a, b, y, u, v in [
        (0, 0, height, 384, 14), (0, -depth, height, 301, 69),
        (length, 0, height, 779, 138), (length, 0, 0.009, 763, 534),
        (0.23, -depth * 0.3, ledge, 401, 352),
        (length - 0.23, -depth * 0.3, ledge, 699, 325),
    ]:
        sample(x + a, z + b, y, u, v, 10 if y < height else 4)

    # Use the vertical arrises of the next two cases. Give partly hidden
    # corners less weight than the front left side of the plinth.
    for i, (a, b) in enumerate([(x1, z1), (x2, z2)]):
        u, v, w, t = [(198, 157, 201, 474), (145, 202, 145, 378)][i]
        sample(a, b, height, u, v)
        sample(a, b, 0, w, t)
        sample(a, b-depth, height, *[(184, 172), (127, 209)][i], 10)
        sample(a+length, b, height, *[(466, 182), (332, 207)][i], 16)
    return errors


if __name__ == '__main__':
    initial = [570, 257, 1, 2.6, 0.72, 2.4, 0.98, 1, -1.45, 1, -3.5, 1, -5.5]
    for eye in (1.50, 1.58, 1.65):
        result = least_squares(residuals, initial, args=(eye,))
        if not result.success:
            raise RuntimeError(result.message)
        print(f'Camera height {eye:.2f} m')
        print('focal px, horizon px, yaw rad, length, depth, height, shelf, 3 near corners in m')
        print(result.x.round(3))
        if eye == 1.65:
            print('Reading      Model      Difference (px)')
            residuals(result.x, eye, True)

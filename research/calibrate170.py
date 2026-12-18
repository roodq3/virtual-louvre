"""Refit the camera for the 900 × 455 reduction of the Louvre photo _E1A7591."""
import numpy as np
from scipy.optimize import least_squares
from project170 import CAMERAS, M


def residual(params, rail_shift):
    focal, camera_x, camera_z, horizon, vanishing, eye, rail = params
    errors = []

    def sample(x, z, y, u, v, weight_u, weight_v):
        scale = focal / ((x - camera_x) * M)
        errors.append((vanishing + scale * (z - camera_z) * M - u) / weight_u)
        errors.append((horizon + scale * (eye - y) - v) / weight_v)

    # Three successive lighting rails near the east door.
    for i, (u, v) in enumerate([(502, 10), (497, 40), (493, 69)]):
        sample(593.8 + 8.25 * i + rail_shift, 351.67, rail, u, v, 10, 5)

    # Door sill and arch apex. Neither is a surveyed height.
    sample(619.3, 351.7, 0, 489, 289, 6, 8)
    sample(619.3, 351.7, 3.95, 489, 110, 6, 14)
    errors.extend([(eye - 1.55) / .14, (rail - 4.18) / .23,
                   (vanishing - 457) / 19, (horizon - 217) / 10])
    return np.array(errors)


if __name__ == '__main__':
    for dx, reference in zip((0, -1.9, 2), CAMERAS):
        fit = least_squares(
            residual, [2250, 551.2, 350.63, 219, 451, 1.55, 4.18], args=(dx,),
            bounds=([1250, 547.2, 348, 190, 410, 1.2, 3.65],
                    [3600, 577, 354, 245, 490, 1.8, 4.55]),
        )
        if not fit.success:
            raise RuntimeError(fit.message)
        print('Rail offset', dx, 'camera', np.round(fit.x[:6], 3), 'rail', round(fit.x[6], 3))
        np.testing.assert_allclose(fit.x[:6], reference, atol=.008)

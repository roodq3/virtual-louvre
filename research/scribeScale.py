"""Estimate the near case from CD201329. Nominal local coordinates only.
The principal point, camera height and vanishing point can be varied without
changing the registered ARKs, image annotations or recorded dimensions.
"""
from math import atan, cos, sin, dist

# Nikon D750. The 35 mm equivalent focal length in the original EXIF is 25 mm.
focal_pixels = 2200 * 25 / 36


def trace(u, v, drop=.64, horizon=662, vanish=2000):
    """Intersect a pixel ray with the plane 'drop' metres below the camera."""
    pitch = atan((734.5 - horizon) / focal_pixels)
    dy = (734.5 - v) / focal_pixels
    scale = drop / (sin(pitch) - dy * cos(pitch))
    right = (u - 1100) * scale / focal_pixels
    forward = scale * (cos(pitch) + dy * sin(pitch))
    yaw = atan((vanish - 1100) / focal_pixels * cos(pitch))
    return (right * sin(yaw) + forward * cos(yaw),
            right * cos(yaw) - forward * sin(yaw))


if __name__ == '__main__':
    # The camera sees the glass from above the deck. The foot and the
    # arch are on the floor, 0.92 m below the gold-coloured labels.
    for h in (652, 662, 672):
        a = trace(144, 1171, horizon=h)
        b = trace(1049, 926, horizon=h)
        c = trace(780, 902, horizon=h)
        foot = trace(1040, 1303, 1.56, h)
        print(f'Horizon {h} px, length {dist(a,b):.2f} m, depth {dist(b,c):.2f} m, '
              f'leg check {dist(b,foot):.2f} m')
    north, south = trace(1303, 927, 1.56), trace(1756, 958, 1.56)
    print(f'East opening from the photograph {dist(north,south):.2f} m')
    print(f'East opening from the plan {(347.3-343.9)*.65:.2f} m')

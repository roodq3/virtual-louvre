"""Estimate coordinates from the Louvre's 2200 × 1466 room 641 photo _MG_6553.

Distances are in metres, east and south of the interior northwest corner.
The frame is rectilinear with square pixels and an assumed central principal
point. Compare the measured vanishing points with an alternative manual fit.
"""
import numpy as np

# Pixel endpoints of edges on the north wall (west vanishing point).
NORTH_WALL = [
    (1576, 456, 2003, 311), (1592, 492, 1986, 374), (1641, 219, 2024, 21),
    (1591, 870, 1891, 886), (1594, 857, 1888, 869), (1675, 223, 2055, 30),
    (1842, 660, 1990, 643), (1844, 663, 1990, 647),
]
WEST_WALL = [
    (39, 106, 378, 148), (42, 127, 379, 168), (1125, 116, 1400, 161),
    (349, 1, 631, 42), (121, 419, 337, 434), (1271, 862, 1402, 861),
    (121, 1130, 252, 1122), (792, 1004, 918, 998), (1258, 1026, 1403, 1019),
]
POINTS = {
    'nw': (1425, 1020), 'WdoorR': (971, 1043), 'photoBase': (545, 1320),
    'bustBase': (1960, 1340), 'case8': (200, 1070), 'case5': (1329, 1030),
    'caseS': (1189, 1042), 'case4': (1708, 1100),
}


def vanishing_point(segments):
    lines = np.array([np.cross([x, y, 1], [u, v, 1]) for x, y, u, v in segments])
    return np.linalg.lstsq(lines[:, :2], -lines[:, 2], rcond=None)[0]


def normal(vector):
    return vector / np.linalg.norm(vector)


def coords(west, north):
    center = np.array([1100, 733])
    focal = np.sqrt(-((west - center) @ (north - center)))

    def ray(point):
        return np.append(point - center, focal)

    w = normal(ray(west))
    n = normal(ray(north))
    down = normal(np.cross(w, n))

    def floor(point):
        direction = ray(point)
        return np.array([direction @ w, direction @ n]) / (direction @ down)

    def unit_height(top, foot):
        """Height above a floor point, measured in units of camera height."""
        direction = ray(top)
        depth = np.linalg.norm(floor(foot)) / np.linalg.norm([direction @ n, direction @ w])
        return 1 - (direction @ down) * depth

    # N 124 was visible in 2019. The 2.265 m relief excludes its plinth.
    eye = 2.265 / (unit_height((546, 446), (546, 1322))
                   - unit_height((546, 1194), (546, 1322)))
    print('focal in px, eye height from relief m', focal, eye)
    corner = floor(POINTS['nw'])
    print('camera rel nw', corner * eye)
    for label, point in POINTS.items():
        print(label, np.round(eye * (corner - floor(point)), 3))
    bust = (unit_height((1960, 718), POINTS['bustBase'])
            - unit_height((1960, 916), POINTS['bustBase']))
    print('independent check of bust H', eye * bust)


if __name__ == '__main__':
    west = vanishing_point(NORTH_WALL)
    north = vanishing_point(WEST_WALL)
    print('vanishing points', west, north)
    coords(west, north)
    coords(np.array([500, 824]), np.array([5640, 810]))

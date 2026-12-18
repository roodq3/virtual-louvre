"""Check the orientation of LP 1739 using four consecutive horsemen.
Pass the original room plates AD100459 and AD100457, then catalogue photograph
0000628104_OG.JPG. Angles are about the vessel's axis, relative to the camera.
"""
from hashlib import sha256
from math import asin, atan, degrees, sin
from pathlib import Path
from statistics import median
import sys

# Image hash, nominal horizontal focal length in pixels, principal x, ends
# of the widest parallel, and rough centres of the four successive heads.
photos = [
    ('117787146c090f3893902928705afee602393a03310af60b361d3bd77923614b',
     1706, 1100, 626, 1222, [(710,634), (823,631), (967,632), (1095,639)]),
    ('000cd5430cf39ef97bec9822e6e6e7bc53e57d89652f3f5cbcbf2777f5c3d6c9',
     1800, 1100, 1903, 2153, [(2016,796), (2066,797), (2117,800)]),
    ('76954b88d590f56a9e4171407d6758b22cd407e2dc461a96862acd0a613717ea',
     3500, 750, 90, 1420, [(255,370), (578,355), (910,365), (1195,378)]),
]

def azimuths(plate, scale):
    _, f, c, left, right, marks = plate
    def ray(u):
        return atan((u - c) / (f * scale))
    axis = (ray(left) + ray(right)) / 2
    ratio = sin(ray(right) - axis)
    for x, y in marks:
        beta = ray(x) - axis
        yield degrees(asin(sin(beta) / ratio) - beta)

assert len(sys.argv) == 4
for arg, plate in zip(sys.argv[1:], photos):
    assert sha256(Path(arg).read_bytes()).hexdigest() == plate[0]
# A sensitivity check, not an independent measurement of the focal lengths.
for scale in (.85, 1, 1.15):
    ref, far, catalog = [list(azimuths(p, scale)) for p in photos]
    for plate, angles in [('AD100457', far), ('0000628104', catalog)]:
        differences = [b - a for a, b in zip(ref, angles)]
        offset = median(differences)
        residual = max(abs(d - offset) for d in differences)
        print(scale, plate, 'angle change', round(offset, 1), 'max deviation', round(residual, 1))
        assert residual < 9

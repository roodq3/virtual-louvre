"""Make horizontal sculpture sections from measured Louvre plate outlines.

Coordinates are on a 240 x 360 reference rectangle, photo fitted and centred,
top left origin. The numbers in the first column are zero-based plate indices.
Each trace contains successive rows with y, left and right pixel coordinates.
Run with python research/profile344.py in the project directory.
"""
from pathlib import Path
import csv
import json

root = Path(__file__).parent.parent
with (root / 'research/344-plates.csv').open(encoding='utf-8-sig') as f:
    photos = {(row['ARK'], int(row['图序']) - 1): row for row in csv.DictReader(f)}
works = json.loads((root / 'src/rooms/athena/athenaArt.json').read_bytes())


def marks(trace):
    return [[float(z) for z in row.split()] for row in trace.split(',')]


def interpolate(points, y):
    if y <= points[0][0]:
        return points[0][1:]
    for a, b in zip(points, points[1:]):
        if y <= b[0]:
            t = (y-a[0]) / (b[0]-a[0])
            return [start+(end-start)*t for start, end in zip(a[1:], b[1:])]
    return points[-1][1:]


def channel(w, index, trace):
    row = photos[w['ark'], index]
    width, height = int(row['宽像素']), int(row['高像素'])
    k = min(240/width, 360/height)
    sw, sh = round(width*k), round(height*k)
    left, top = (240-sw)//2, (360-sh)//2
    data = marks(trace)
    a, b = min(p[1] for p in data), max(p[2] for p in data)
    t, u = data[0][0], data[-1][0]
    assert left <= a < b <= left+sw and top <= t < u <= top+sh
    def pos(x):
        return max(0, min(255, round((x-a)*255/(b-a))))
    def line(v):
        y = t + (u-t)*v
        lo, hi = interpolate(data, y)
        result = [pos(lo), pos(hi)]
        # The two arms of MR 282 leave open space alongside the torso.
        if w['id'] == 1731 and index == 0:
            if 61 <= y < 102:
                inner = interpolate(marks('61 121 182,68 132 182,80 131 185,96 130 181,101 153 180,102 175 176'),y)
                result[1:1] = list(map(pos, inner))
            if 150 < y <= 158:
                inner = interpolate(marks('150 63 64,152 56 81,158 51 82'),y)
                result[1:1] = list(map(pos, inner))
        return result
    return [index,(a-left)/sw,(t-top)/sh,(b-a)/sw,(u-t)/sh],line


out = {}
def build(key, traces):
    w = next(w for w in works if w['id'] == key)
    data = [channel(w, n, trace) for n, trace in traces]
    sections = []
    for j in range(264):
        v = (j+.5)/264
        front = data[0][1](v)
        if key == 1727:
            # No orthogonal or rear plate for MR 285. Narrow the head,
            # flare at shoulder height and lower the folds to the base.
            size = interpolate(marks('0 95 162,.04 45 193,.10 33 212,.17 65 193,.20 39 224,.28 18 239,.37 45 202,.56 30 211,.85 14 232,.96 7 242,1 0 255'), v)
            sides = [round(x) for x in size]
        else:
            sides = data[1][1](v)+data[2][1](v)
        assert all(lo < hi for lo, hi in zip(front, front[1:])), (key, j, front)
        sections.append(sides+front)
    out[key] = {'plates': [s[0] for s in data], 'profiles': sections}


build(1727, [(0, '31 113 117,37 110 118,40 100 127,49 99 129,57 98 130,61 100 130,72 104 125,83 105 129,92 78 155,99 78 156,117 84 151,132 82 153,153 79 155,162 78 153,172 83 147,192 82 155,214 80 156,217 84 152,252 83 154,290 84 158,320 89 163,338 89 165,343 84 154,347 105 148,350 108 115')])
build(1728, [
    (0,'76 110 119,79 104 133,89 97 149,98 96 151,122 99 160,130 96 158,136 94 142,162 91 146,170 93 146,187 94 144,210 91 146,230 90 152,243 91 154,250 91 152,266 91 160,276 91 161,280 100 139'),
    (3,'17 121 126,31 110 140,46 107 150,75 106 151,92 113 149,110 102 152,139 94 154,148 94 149,171 93 148,190 91 145,240 87 139,270 84 134,306 80 128,317 85 115'),
    (2,'17 120 124,27 96 154,42 90 166,79 80 162,94 78 159,103 103 165,139 97 172,159 91 174,169 100 171,235 91 168,265 77 168,302 64 167,317 65 165')])
build(1729, [
    (0,'45 104 120,50 96 139,58 70 157,62 61 183,82 63 179,96 56 191,103 56 187,128 61 192,147 68 177,169 80 167,193 78 168,222 69 178,243 75 164,278 91 149,303 102 134,309 110 122'),
    (2,'31 112 120,37 94 146,48 79 173,71 54 184,88 45 199,107 41 194,129 43 197,145 47 198,168 59 197,178 71 192,199 80 195,210 77 162,226 67 157,244 69 154,270 72 158,289 78 173,303 83 164,327 98 150,332 104 137'),
    (3,'46 117 125,54 100 136,62 58 180,82 51 182,100 45 181,129 51 180,155 58 167,183 68 164,207 64 168,228 62 171,246 68 168,275 78 155,309 98 141,318 106 130')])
build(1730, [
    (12,'65 110 115,71 106 118,84 102 122,91 105 120,104 108 117,110 102 139,119 96 147,136 91 160,143 91 165,152 88 157,162 86 152,164 87 138,184 89 141,194 91 134,225 92 136,239 92 141,242 92 136,261 92 141,276 92 150,285 92 148,292 99 132,295 108 120'),
    (3,'32 111 122,39 104 129,53 98 132,60 104 135,71 100 126,84 93 116,99 86 122,113 85 133,128 85 136,132 82 141,141 82 136,162 80 139,175 79 142,190 84 141,194 92 141,230 92 144,243 94 143,247 94 138,290 93 138,318 86 141,323 96 135'),
    (6,'29 121 125,43 111 134,60 109 133,76 113 131,87 104 138,101 82 146,128 56 153,143 56 154,157 64 153,161 89 154,189 91 156,200 96 152,244 91 150,270 85 151,321 73 149,336 73 151')])
build(1731, [
    (0,'57 119 124,60.9 116 121,61 115 186,68 112 189,80 109 191,90 114 189,101 115 186,105 106 186,114 99 184,119 95 160,137 89 158,142 81 151,144 57 149,148 50 145,154 48 145,158 50 146,159 84 146,177 90 148,194 95 147,218 95 151,231 96 149,254 96 145,274 98 147,288 98 151,297 96 162,302 102 157'),
    (4,'58 99 104,69 91 119,80 93 123,90 93 121,104 86 108,123 80 120,139 74 123,144 75 158,149 75 188,155 82 189,161 82 126,190 82 132,220 83 130,248 89 124,276 83 126,298 77 131,305 82 128'),
    (1,'58 121 127,67 58 134,89 55 137,109 58 150,115 64 153,119 90 155,139 93 163,152 100 177,155 102 167,162 104 163,199 100 151,227 101 151,248 105 149,278 101 151,300 90 153')])
build(1732, [
    (0,'77 90 101,82 83 148,94 71 154,109 68 158,130 71 160,145 79 160,168 78 161,196 77 158,209 77 154,214 77 144,246 76 145,261 76 146,274 77 148,284 66 150,288 78 147'),
    (1,'33 119 130,40 111 139,53 101 146,74 88 148,100 86 147,110 86 148,115 91 149,155 80 147,173 84 147,212 79 144,232 81 143,237 81 137,283 77 135,313 76 137,321 81 133'),
    (9,'73 94 107,82 84 150,98 78 163,119 75 157,150 74 153,211 80 157,221 96 155,269 94 157,283 92 163,292 92 161')])
(root / 'src/rooms/athena/athenaProfiles.json').write_text(json.dumps(out, separators=(',', ':'))+'\n')

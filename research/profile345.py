"""Make horizontal sculpture sections from measured Louvre plate outlines.

Coordinates are on a 240 x 360 reference rectangle, photo fitted and centred,
top left origin. The numbers in the first column are zero-based plate indices.
Each trace contains successive rows with y, left and right pixel coordinates.
Run with python research/profile345.py in the project directory.
"""
from pathlib import Path
import csv
import json

root = Path(__file__).parent.parent
with (root / 'research/345-plates.csv').open(encoding='utf-8-sig') as f:
    photos = {(row['ARK'], int(row['图序']) - 1): row for row in csv.DictReader(f)}
works = json.loads((root / 'src/rooms/melos/melosArt.json').read_bytes())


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

        return result
    # LL 299 has an existing 4400p main image. All museum plates are extra.
    return [index+int(w['id']==114),(a-left)/sw,(t-top)/sh,(b-a)/sw,(u-t)/sh],line

works.append({'id':114,'ark':'cl010277627'})
out = {}
def build(key, traces, guess=None):
    w = next(w for w in works if w['id'] == key)
    data = [channel(w, n, trace) for n, trace in traces]
    sections = []
    for j in range(300):
        v = (j+.5)/300
        front = data[0][1](v)
        if guess:
            sides = [round(x) for x in interpolate(marks(guess), v)]
        else:
            sides = data[1][1](v)+data[2][1](v)
        section = sides+front
        assert all(0 <= lo < hi <= 255 for lo, hi in zip(section[::2], section[1::2])), (key,j,section)
        sections.append(section)
    out[key] = {'plates': [s[0] for s in data], 'profiles': sections}

# LL 299. The neutral dark backdrops allow the profile of drapery to be read.
build(114, [
    (11, '44 88 100,47 83 105,52 80 107,63 79 106,70 87 104,78 88 104,80 88 106,83 86 129,89 79 130,98 71 131,109 71 130,119 75 130,129 78 130,130 88 130,137 88 130,153 81 132,165 78 135,172 76 139,183 73 136,192 73 138,197 79 138,204 79 141,219 80 144,227 85 146,238 82 150,241 87 151,263 89 154,267 88 153,276 92 154,291 100 158,299 100 158,302 96 155,304 80 153,316 79 141,320 80 137'),
    (9, '48 126 135,52 110 140,59 109 146,67 114 144,74 111 146,78 110 141,83 106 139,87 104 128,96 98 133,107 94 133,117 94 139,129 94 132,146 95 129,166 87 132,172 85 140,181 82 149,192 84 153,202 92 157,216 94 164,227 94 168,240 94 165,252 93 162,274 91 159,291 94 159,305 93 155,311 91 154,316 78 159,321 78 153,328 120 130'),
    (20, '37 133 139,43 124 154,55 122 152,66 122 142,68 98 142,76 95 151,91 95 161,102 94 160,116 94 156,126 94 152,129 94 143,153 90 152,163 87 153,171 83 155,179 84 159,194 86 159,200 86 152,218 82 150,230 79 144,247 71 148,258 67 142,273 66 140,290 65 134,304 62 128,316 62 124,321 65 151,328 65 151,339 82 152')])
# MNC 926 and Ma 4715 have frontal views only. Back and side relief is inferred.
build(1733, [(0, '93 137 147,98 82 156,102 75 165,108 66 173,113 48 175,123 46 177,143 45 177,171 44 179,183 49 179,198 59 179,219 59 179,239 50 179,258 44 180,277 40 181,286 42 181,292 55 166')], '0 98 157,.08 41 206,.19 18 241,.35 11 249,.53 3 254,.62 6 245,.9 37 244,1 48 218')
build(1734, [
    (7,'46 136 150,51 116 163,57 110 175,70 103 180,81 99 184,98 107 184,112 115 188,123 122 187,135 126 188,145 101 186,154 73 177,169 51 180,181 43 182,192 39 180,212 36 171,219 37 169,226 69 167,243 70 163,257 72 160,264 82 158,279 88 150,290 92 137,298 94 122,301 98 117'),
    (9,'28 120 130,36 109 145,45 80 157,55 65 162,78 61 168,91 62 167,100 66 165,115 67 179,125 69 183,136 80 186,142 73 188,149 80 191,151 106 191,166 111 191,174 100 192,185 94 192,200 91 191,219 81 187,240 75 185,258 74 182,277 80 178,293 78 177,319 77 172,331 88 161,335 118 150'),
    (10,'53 100 118,60 87 128,75 74 146,92 69 154,112 65 144,123 58 139,139 60 123,146 60 138,156 62 164,170 71 195,185 67 210,207 72 219,223 78 221,234 81 211,237 82 192,274 96 188,288 102 179,305 108 164,320 122 160')])
build(1735, [
    (2,'68 119 143,73 88 155,81 73 166,95 60 178,110 54 185,137 51 189,160 52 188,181 57 181,204 67 181,219 65 184,247 60 184,261 66 177,282 80 158,299 92 146'),
    (0,'71 112 122,78 78 142,87 66 155,110 58 173,129 52 181,151 48 182,161 48 183,164 60 182,174 63 183,179 66 183,188 65 183,195 70 184,204 98 184,221 100 186,247 100 176,261 82 168,274 82 155,281 101 142'),
    (3,'48 100 137,53 92 157,65 74 174,83 62 188,106 55 196,143 55 198,169 58 195,197 61 185,232 57 189,247 58 187,270 67 179,292 82 160,298 94 144')])
build(1736,[(1,'56 132 145,61 84 155,69 74 167,82 51 184,105 39 191,126 35 195,160 36 202,185 43 199,201 49 184,209 53 193,219 55 197,235 48 197,254 45 201,278 40 208,305 34 211,316 46 209,322 64 191,325 98 155')], '0 85 167,.06 47 223,.17 18 244,.33 8 243,.57 1 249,.68 24 232,.88 55 247,1 69 255')
(root / 'src/rooms/melos/melosProfiles.json').write_text(json.dumps(out, separators=(',', ':'))+'\n')

"""Estimate the camera rays of the 2021 Louvre view. Offline, Python 3 stdlib."""
from pathlib import Path
from itertools import product
import csv

HERE = Path(__file__).resolve().parent
PHOTO = 'https://collections.louvre.fr/media/room_image/_E1A7591.jpg'
# Camera parameters from a 900x455 copy. Use the full 1482x750 image to pick tips.
# Focal length, camera X, camera Z, horizon, vanishing X, eye height in metres.
CAMERAS = ((2065.28,552.06,350.80,216.76,460.93,1.54),
           (2112,549.76,350.83,217.17,461.96,1.54),
           (2016.09,554.48,350.77,216.30,459.82,1.54))
M = 0.65

def project(cam, height, x, top, bottom):
    f,cx,cz,horizon,vanishing,eye = cam
    scale = (bottom - top) * 455 / 750 / height
    assert scale > 0
    return (cx + f / scale / M, cz + (x * 900 / 1482 - vanishing) / scale / M,
            eye + (horizon - bottom * 455 / 750) / scale)

def solve(row):
    x, top, bottom, margin = map(int, (row[k] for k in ['中心横坐标','顶部像素','底部像素','读图扰动像素']))
    h = float(row['高度厘米']) / 100
    original = project(CAMERAS[0], h, x, top, bottom)
    envelope = [project(c,h,x+i,top+j,bottom+k) for c in CAMERAS
                for i,j,k in product((-margin,margin),repeat=3)]
    low_high = [val for axis in zip(*envelope) for val in (min(axis),max(axis))]
    return [row['ARK'],row['馆藏号'],*[round(v,2) for v in (*original,*low_high)],row['判读依据与疑点'],PHOTO,row['馆藏出处']]

if __name__ == '__main__':
    with (HERE/'170-landmarks.csv').open(encoding='utf-8-sig') as file:
        rows = [solve(r) for r in csv.DictReader(file)]
    by_number = {r[1]:r for r in rows}
    assert len(rows) == len(by_number) == 13
    trio = [by_number['CA '+str(n)] for n in [2957,2959,2958]]
    assert trio[0][3] < trio[1][3] < trio[2][3]
    assert all(0.95 < r[4] < 1.05 for r in trio)
    assert max(r[4] for r in trio) - min(r[4] for r in trio) < .05
    with (HERE/'170-projection.csv').open('w',encoding='utf-8-sig',newline='') as file:
        table = csv.writer(file)
        table.writerow(['ARK','馆藏号','图上X','图上Z','底高米','X下限','X上限','Z下限','Z上限','底高下限米','底高上限米','判读依据与疑点','馆方照片','馆藏出处'])
        table.writerows(rows)

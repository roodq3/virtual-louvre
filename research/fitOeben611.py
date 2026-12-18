"""Approximate spatial registration of two Oeben cabinet views.

Tangopaso, Wikimedia Commons 67184845 and 67184854, 2018-02-28.
Work at 960 x 720, on undistorted pinhole approximation. Set
OPENBLAS_NUM_THREADS=1 to avoid oversubscribing small dense solves.
Dependencies: NumPy, SciPy. Run with --write to publish the observations.
"""
import argparse
import csv
from pathlib import Path

import numpy as np
from scipy.optimize import least_squares


def project(cam,f,points):
    cx, cy, cz, az, el, roll = cam
    a,b=np.cos(az),np.sin(az)
    x,y,z=(np.asarray(points)-[cx,cy,cz]).T
    x,d=x*a-z*b,-x*b-z*a
    a,b=np.cos(el),np.sin(el)
    y,d=y*a-d*b,y*b+d*a
    a,b=np.cos(roll),np.sin(roll)
    return np.column_stack((480+f*(x*a-y*b)/d,360-f*(x*b+y*a)/d))

# Paired landmarks. Each observation is a stable detail of the same
# object in both frames, in pixels. Approximate x,y,d are nuisance
# parameters except for explicitly given dimensions or support heights.
features=[
 ('挂钟盘心',[0,2.43,.155],[.045,.3,.05],[500,36,382,55]),
 ('挂钟底尖',[0,1.93,.075],[.045,.3,.04],[511,148,372,172]),
 ('左托上沿',[-.58,1.85,.105],[.19,.22,.042],[416,166,254,177]),
 ('右托上沿',[.58,1.85,.105],[.19,.22,.042],[600,158,470,193]),
 ('左托垂端',[-.58,1.45,.06],[.19,.22,.035],[420,236,251,267]),
 ('右托垂端',[.58,1.45,.06],[.19,.22,.035],[604,244,469,267]),
 ('左灯底尖',[-1,1.76,.092],[.34,.35,.048],[348,183,83,191]),
 ('右灯底尖',[1,1.76,.092],[.34,.35,.048],[746,183,558,220]),
 ('左烛台顶部',[-.38,1.227,.33],[.14,.01,.15],[428,273,316,312]),
 ('右烛台顶部',[.38,1.227,.33],[.14,.01,.15],[550,282,462,307]),
 ('女神头部',[-.09,1.26,.34],[.09,.085,.12],[478,262,370,292]),
 ('树冠尖端',[.10,1.355,.33],[.08,.02,.12],[499,249,416,278]),
 ('长桌左端',[-.755,.977,.30],[.036,.005,.19],[381,321,237,372]),
 ('长桌右端',[.755,.977,.30],[.036,.005,.19],[623,344,510,358]),
 ('针线桌台面',[1.18,.692,.21],[.31,.01,.11],[685,415,557,394]),
 ('针线桌右前脚',[1.31,.0,.33],[.31,.005,.13],[690,577,583,504]),
 ('翻开阅读架',[.65,.78,1.21],[.39,.10,.48],[435,444,720,423]),
 ('文具盘中心',[-1.17,.78,1.12],[.48,.09,.47],[198,355,213,492]),
 ('瓷狮背部',[1.75,1.05,.41],[.35,.20,.24],[838,387,700,336]),
]
observed=np.array([a[-1]for a in features])
guess=np.array([a[1]for a in features])
sigma=np.array([a[2]for a in features])
camera=np.array([[2.15,1.25,3.25,.57,-.085,0.],[-2.12,1.25,3.25,-.57,-.085,0.]])
# Canon PowerShot G15, 6.1 mm lens. The EXIF focal plane is 0.293
# inch wide (2816 pixels at 2816000/293 pixels per inch). It constrains
# the shared focal length loosely because cropping and distortion vary.
focal = 960 * 6.1 / (25.4 * .293)


def unpack(v):
    return v[:12].reshape(2,6),v[12],v[13:].reshape(-1,3)


def fit(uv,prior=focal):
    def residual(v):
        cams,f,p=unpack(v)
        projection=np.column_stack([project(c,f,p)for c in cams])
        pairs=[]
        for i,j in [(2,3),(4,5),(6,7),(8,9)]:
            pairs.extend([(p[i,0]+p[j,0])/.042,(p[i,1]-p[j,1])/.022,(p[i,2]-p[j,2])/.049])
        for i,h in [(2,.405),(3,.40)]:
            pairs.extend([(p[i,1]-p[i+2,1]-h)/.013,(p[i,0]-p[i+2,0])/.012])
        # The left and right apparent extrema of a curved marble top
        # can correspond to slightly different surface points.
        weights = np.full((len(p), 1), 4.5)
        weights[12:14] = 9.
        return np.r_[((projection-uv)/weights).ravel(),((p-guess)/sigma).ravel(),pairs,
                ((cams-camera)/[1.15,.35,1.20,.36,.22,.05]).ravel(),(f-prior)/44.]
    return unpack(least_squares(residual,np.r_[camera.ravel(),prior,guess.ravel()],max_nfev=50).x)

def register(write):
    cams, f, points = fit(observed)
    pred = np.column_stack([project(c, f, points) for c in cams])
    err = pred - observed
    rms = np.sqrt(np.mean(err**2))
    assert rms < 4 and len(points) == 19
    assert abs(points[13, 0] - points[12, 0] - 1.545) < .08
    # Test sensitivity to a focal-length change and a coherent lateral
    # shift in the matched points. This is not a statistical confidence interval.
    alternatives = [fit(observed, focal * scale)[2] for scale in (.94, 1.06)]
    for shift in (-4, 4):
        for offset in ([shift, 0, -shift, 0], [0, shift, 0, -shift]):
            alternatives.append(fit(observed + offset)[2])
    sensitivity = np.max(np.abs(np.array(alternatives) - points), axis=0)
    fields = ['部位', '图一横', '图一纵', '图二横', '图二纵', '向右米', '高度米', '距墙米',
              '图一偏移像素', '图二偏移像素', '横向敏感度米', '高度敏感度米', '纵深敏感度米']
    rows = []
    for item, pt, delta, spread in zip(features, points, err, sensitivity):
        distance = np.linalg.norm(delta.reshape(2, 2), axis=1)
        row = [item[0], *map(str, item[3]), *[f'{v:.3f}' for v in pt],
               *[f'{v:.1f}' for v in distance], *[f'{v:.3f}' for v in spread]]
        rows.append(row)
    path = Path(__file__).with_name('611-spatial.csv')
    if write:
        with path.open('w', encoding='utf-8-sig', newline='') as fp:
            csv.writer(fp).writerows([fields, *rows])
    with path.open(encoding='utf-8-sig', newline='') as fp:
        saved = list(csv.reader(fp))
    assert saved[0] == fields and len(saved) == len(rows)+1
    for actual, expected in zip(saved[1:], rows):
        assert actual[:5] == expected[:5]
        np.testing.assert_allclose(list(map(float, actual[5:])), list(map(float, expected[5:])), atol=.002)
    print(f'611. Focal length {f:.1f} px, RMS per image coordinate {rms:.2f} px.')
    for c in cams:
        print('Camera centre in metres, then yaw, pitch and roll in radians', c.round(3))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    register(parser.parse_args().write)

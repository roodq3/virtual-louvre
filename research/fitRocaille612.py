"""Approximate spatial registration of two Rocaille room views.

Tangopaso, Wikimedia Commons 67160386 and 67160402, 2018-02-28.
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

# Identify tapestry features on the 758 x 553 main photograph.
# Width and height are measured (5.05 and 3.60 m). Leave a few cm for
# ripples of the hanging textile and a larger allowance for the dado height.
fabric=[
 ('舞会内框左上',201,198, [31,84,576,126]),
 ('舞会内框右上',544,198, [384,149,902,68]),
 ('舞会内框左下',201,367, [30,282,575,278]),
 ('舞会内框右下',544,366, [383,292,903,250]),
 ('下方蓝色徽章',372,434, [230,366,719,334]),
 ('舞会红裙',436,292, [292,225,778,171]),
 ('男舞者头部',376,226, [234,150,723,131]),
 ('坐姿观众面部',239,300, [78,209,610,210]),
]
features=[
 (name,[(u-379)*5.05/746, .96+(547-v)*3.60/541, .0],[.036,.134,.03],uv)
 for name,u,v,uv in fabric
]+[
 ('左壶底座',[-.24,.936,.36],[.12,.008,.15],[218,490,668,451]),
 ('右壶底座',[.24,.936,.36],[.12,.008,.15],[300,479,749,460]),
 ('左壶口',[-.24,1.38,.36],[.12,.057,.15],[218,420,667,386]),
 ('右壶口',[.24,1.38,.36],[.12,.057,.15],[301,414,749,394]),
 ('斗柜门缝上缘金饰',[0,.875,.68],[.155,.026,.056],[285,508,684,479]),
 ('斗柜前左外角',[-.702,.936,.605],[.145,.01,.08],[172,503,598,456]),
 ('斗柜前右外角',[.702,.936,.605],[.145,.01,.08],[372,483,796,474]),
 ('蓝裙少女扶手椅背顶',[1.12,1.03,.29],[.30,.024,.32],[409,455,933,447]),
 ('斜倚人物扶手椅背顶',[-1.12,1.03,.29],[.30,.024,.32],[36,492,567,432]),
 ('花树立像椅背顶',[-.52,.942,1.04],[.40,.022,.45],[203,516,551,463]),
 ('园丁椅背顶',[.61,.95,1.38],[.6,.022,.58],[493,501,728,507]),
 ('坐姿女子椅背顶',[.09,.95,1.56],[.68,.035,.59],[388,525,532,492]),
 ('俄耳甫斯椅背顶',[1.34,.94,1.43],[.73,.042,.70],[643,485,931,545]),
 ('立姿女子椅背顶',[-1.21,.95,1.24],[.62,.04,.63],[47,535,456,456]),
 ('吊灯最低水滴',[0,2.65,2.43],[.44,.42,.63],[538,176,419,160]),
]
observed=np.array([a[-1]for a in features])
guess=np.array([a[1]for a in features])
sigma=np.array([a[2]for a in features])
camera=np.array([[-1.72,1.57,5.1,-.60,.01,0.],[1.72,1.57,5.1,.60,-.01,0.]])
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
        # The tapestry may hang higher or lower, but the locations within
        # it are constrained by the measured size of the woven panel.
        for k in range(1, len(fabric)):
            pairs.append(((p[k,1]-p[0,1])-(guess[k,1]-guess[0,1]))/.024)
        for i,j in [(8,9),(10,11),(13,14)]:
            pairs.extend([(p[i,0]+p[j,0]-2*p[12,0])/.047,(p[i,2]-p[j,2])/.038])
        pairs.append((p[14,0]-p[13,0]-1.4)/.06)
        for k in (8,9):
            pairs.extend([(p[k,0]-p[k+2,0])/.012,(p[k,2]-p[k+2,2])/.012])
        weights = np.full((len(p), 1), 4.2)
        weights[12:15] = 5.
        weights[15:22] = 6.
        return np.r_[((projection-uv)/weights).ravel(),((p-guess)/sigma).ravel(),pairs,
                ((cams-camera)/[1.15,.35,1.20,.36,.22,.05]).ravel(),(f-prior)/44.]
    return unpack(least_squares(residual,np.r_[camera.ravel(),prior,guess.ravel()],max_nfev=50).x)

def register(write):
    cams, f, points = fit(observed)
    pred = np.column_stack([project(c, f, points) for c in cams])
    err = pred - observed
    rms = np.sqrt(np.mean(err**2))
    assert rms < 6 and len(points) == 23
    assert abs(points[14, 0] - points[13, 0] - 1.40) < .11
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
    path = Path(__file__).with_name('612-spatial.csv')
    if write:
        with path.open('w', encoding='utf-8-sig', newline='') as fp:
            csv.writer(fp).writerows([fields, *rows])
    with path.open(encoding='utf-8-sig', newline='') as fp:
        saved = list(csv.reader(fp))
    assert saved[0] == fields and len(saved) == len(rows)+1
    for actual, expected in zip(saved[1:], rows):
        assert actual[:5] == expected[:5]
        np.testing.assert_allclose(list(map(float, actual[5:])), list(map(float, expected[5:])), atol=.002)
    print(f'612. Focal length {f:.1f} px, RMS per image coordinate {rms:.2f} px.')
    for c in cams:
        print('Camera centre in metres, then yaw, pitch and roll in radians', c.round(3))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    register(parser.parse_args().write)

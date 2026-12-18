"""Salle 624. Estimate positions on the table from one picture and two scale checks.

Input pixel coordinates refer to public/rooms/291811.jpg. The mirror starts
near y=326 at the left table edge. Neither the cropped plates nor their images
in the mirror are counted. Identifiers of paired objects remain unresolved.
"""
import csv
from io import StringIO
from pathlib import Path
import sys
import numpy as np

base = Path(__file__).resolve().parent


def read(name):
    with (base/f'624-{name}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def solve(data):
    # Fit in centimetres using the two known edges of the textile. Set H33 = 1.
    x, y, u, v = data.T
    x = x * 479 / 1500
    y = y * 285 / 938
    a = np.zeros((len(x)*2, 8))
    for n, image in enumerate([u, v]):
        a[n::2, n*3:n*3+3] = np.stack([x, y, np.ones_like(x)], 1)
        a[n::2, -2:] = np.stack([-image*x, -image*y], 1)
    b = np.stack([u, v], 1).ravel()
    return np.append(np.linalg.lstsq(a, b, rcond=None)[0], 1).reshape(3, 3)


def calibrate(h, cx, cy):
    # With square pixels the first two columns of K^{-1} H have equal norm
    # for orthonormal axes on the plane of the tapestry.
    d = h.copy()
    d[0] -= cx*d[2]
    d[1] -= cy*d[2]
    f2 = ((d[:2, 0]**2).sum() - (d[:2, 1]**2).sum()) / (d[2, 1]**2 - d[2, 0]**2)
    assert f2 > 0
    return np.sqrt(f2), h[0, 0]/h[2, 0], h[1, 0]/h[2, 0]


# Plate silhouettes (leftmost pixel, rightmost pixel, centre row).
edges = np.array([[57, 177, 468], [51, 149, 421], [45, 129, 391], [43, 118, 369],
                  [39, 105, 355], [39, 96, 344], [40, 91, 334]], dtype=float)
plates = [[(l+r)*.5, y] for l, r, y in edges]
candles = [[503, 403], [263, 324]]
points = np.array(plates + candles + [[397, 403], [296, 358], [234, 336], [179, 320],
                                    [255, 395], [207, 358], [146, 344], [547, 462]])
kind = (['盘列']*7 + ['四枝烛台']*2 + ['带盖器']*4 + ['餐罩']*2 + ['瓶架', '大餐罩'])
# Candidates describe form, not a linkage to a specific accession.
candidates = (['OA 12371 1-12']*7 + ['OA 10609 / 10610']*2 +
              ['OA 10606 / 10607 / 10608 / 12381 / 12382']*4 +
              ['OA 10619–10622']*2 + ['OA 10602 / 10603', 'OA 10623 / 10624'])


def reconstruction(h, cx=475., cy=250., offset=0., error=None, tops=None, rim=0., radius=12.5):
    f, vx, horizon = calibrate(h, cx, cy)
    horizon += offset
    p = points if error is None else points + error
    # Derive the lens height above the tabletop
    # from each candlestick and take the mean for the selected camera.
    bottom = p[7:9, 1]
    if tops is None:
        tops = np.array([272., 259.])
    heights = 55.5*(bottom-horizon)/(bottom-tops)
    eye = heights.mean()
    height = np.full(len(points), eye)
    height[:7] -= rim
    x = height*(p[:, 0]-cx)/(p[:, 1]-horizon)
    z = height*f/(p[:, 1]-horizon)
    # The centre of a projected ellipse is slightly nearer in image space
    # than the projection of its centre. Undo this for the seven dishes.
    factor = .5 + .5*np.sqrt(1 + 4*(radius/z[:7])**2)
    x[:7] *= factor
    z[:7] *= factor
    den = z[:7]**2-radius**2
    apparent_width = 2*f*radius*np.sqrt(x[:7]**2+den)/den
    sn = (vx-cx)/np.hypot(f, vx-cx)
    cs = f/np.hypot(f, vx-cx)
    pos = np.stack([cs*x-sn*z, sn*x+cs*z], 1)
    return pos-pos[0], apparent_width, heights, (f, vx, horizon)


def fit(h, rim, radius, training):
    # The optical centre of a cropped photograph need not be the image centre.
    # Fit just the horizontal centre to one set of plates and reserve the rest.
    best = None
    for cx in np.arange(440., 511., .5):
        trial = reconstruction(h, cx=cx, rim=rim, radius=radius)
        errors = trial[1] - (edges[:, 1]-edges[:, 0])
        loss = np.mean((errors[training])**2)
        if best is None or loss < best[0]:
            best = (loss, cx, trial, errors)
    return best[1:]


def evaluate():
    info = {r['馆藏号']: r['尺寸'] for r in read('audit')}
    assert 'Hauteur 285 cm · Longueur 479 cm' in info['OA 11930']
    assert info['OA 12371 1-12'] == 'Diamètre 25 cm'
    assert all(info[k].startswith('Hauteur 55,5 cm') for k in ('OA 10609', 'OA 10610'))
    data = np.array([list(r.values()) for r in read('matched')], dtype=float)
    assert data.shape == (738, 4) and data[:, 2].min() > 320
    h = solve(data)
    pos, widths, heights, params = reconstruction(h)
    print('Focal length and vanishing point (px)', np.round(params, 2))
    print('Lens height above table, two independent estimates (cm)', np.round(heights, 2))
    print('Predicted minus observed plate widths (px)', np.round(widths-(edges[:, 1]-edges[:, 0]), 2))

    baseline = np.median(np.abs(widths - (edges[:, 1]-edges[:, 0])))
    # Report the failed test of a centred camera, do not erase its residual.
    print('Centred median error (px)', round(baseline, 2), 'within six pixels', baseline < 6)
    opt = {}
    for radius in (12.5, 15.35):
        for rim in (0., 1.5, 3.):
            held = []
            for phase in [0, 1]:
                train = (np.arange(7) % 2 == phase)
                cx, result, residuals = fit(h, rim, radius, train)
                held.extend(residuals[~train])
            rmse = np.sqrt(np.mean(np.square(held)))
            opt[radius, rim] = rmse
            print('Diameter, rim above cloth (cm), holdout RMS (px)', radius*2, rim, round(rmse, 2))
    assert opt[12.5, 1.5] < opt[15.35, 1.5] and opt[12.5, 1.5] < 6
    cx, (pos, widths, _, params), residuals = fit(h, 1.5, 12.5, np.ones(7, dtype=bool))
    print('Conditional centre (px)', cx, 'focal length (px)', round(params[0], 2))
    print('Residuals (px)', np.round(residuals, 2))
    rng = np.random.default_rng(624)
    scenarios = []
    for _ in range(600):
        # Resample by spatial block rather than pretending that all SIFT
        # matches are independent. Reuse only the verified matching set.
        keep = rng.integers(0, 2, (6, 5)).astype(bool)
        choose = keep[(data[:, 0]//250).astype(int), (data[:, 1]//188).astype(int)]
        if choose.sum() < 185:
            continue
        perturb = rng.uniform(-2, 2, points.shape)
        # The rim of the vessel in front masks the far foot. Include the
        # earlier bottom-of-silhouette reading (332) among plausible points.
        perturb[8, 1] = rng.uniform(-4, 8)
        candidate, _, _, _ = reconstruction(
            solve(data[choose]), 475+rng.uniform(-35, 35), 250+rng.uniform(-12, 12),
            rng.uniform(-3, 3), perturb, np.array([272., 259.])+rng.uniform(-2, 2, 2),
            rim=rng.uniform(0, 3))
        scenarios.append(candidate)
    samples = np.array(scenarios)
    assert len(samples) > 450
    low, high = np.percentile(samples, [5, 95], axis=0)
    avg = samples[:, 6, 1]/6
    print('Average pitch (cm) and sensitivity', round(pos[6, 1]/6, 2), np.round(np.percentile(avg, [5, 95]), 2))
    print('Candelabra spacing (cm)', round(np.linalg.norm(pos[8]-pos[7]), 2))
    assert np.all(np.diff(pos[:7, 1]) > 25) and np.ptp(pos[:7, 0]) < 5
    assert 40 < pos[6, 1]/6 < 60
    assert np.median(np.abs(widths - (edges[:, 1]-edges[:, 0]))) < 6
    out = StringIO(newline='')
    writer = csv.writer(out)
    writer.writerow(['图号', '序号', '形制', '候选组', '横像素', '纵像素', '横向厘米', '纵向厘米',
                     '横向P05', '横向P95', '纵向P05', '纵向P95', '盘宽像素', '模型盘宽像素'])
    for i, ((x, y), (u, v)) in enumerate(zip(pos, points)):
        pair = [int(edges[i, 1]-edges[i, 0]), round(widths[i], 1)] if i < 7 else ['', '']
        span = [low[i, 0], high[i, 0], low[i, 1], high[i, 1]]
        writer.writerow(['291811', i+1, kind[i], candidates[i], u, v, round(x, 1), round(y, 1),
                         *[round(float(z), 1) for z in span], *pair])
    return out.getvalue().encode('utf-8-sig')


if __name__ == '__main__':
    content = evaluate()
    dest = base/'624-table.csv'
    if '--write' in sys.argv:
        dest.write_bytes(content)
    assert dest.read_bytes() == content


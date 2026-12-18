"""Registration for Salle Robert-Joseph Auguste. Needs numpy and OpenCV 4 with SIFT."""
import csv
from hashlib import sha256
from itertools import product
from pathlib import Path
import sys

import cv2
import numpy as np

base = Path(__file__).resolve().parent
cv2.setNumThreads(1)


def read(name):
    with (base / f'624-{name}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def verify():
    records = {o['ARK']: o for o in read('audit')}
    assert len(records) == 38 and all('Salle 624 ' in o['复核位置'] for o in records.values())
    notes = read('readings')
    assert len(notes) == 38 and {r['ARK'] for r in notes} == records.keys()
    for r in notes:
        obj = records[r['ARK']]
        assert r['馆藏号'] == obj['馆藏号'] and r['馆方档案'] == obj['馆方档案']
        assert r['中文名称'] and r['英文名称'] and len(r['中文导读']) > 24 and len(r['英文导读']) > 80
    refs = read('references')
    assert len(refs) == 7
    media = {}
    for r in refs:
        file = base / r['存放位置']
        assert sha256(file.read_bytes()).hexdigest() == r['SHA-256']
        assert r['署名'] and (r['编号'] == '291811' or r['ARK'] in records)
        media[r['编号']] = file
    assert 'Hauteur 285 cm · Longueur 479 cm' in records['cl010111210']['尺寸']
    for k in ['cl010113051', 'cl010115689']:
        assert records[k]['尺寸'].startswith('Hauteur 55,5 cm')
    return media


def rematch(files, threshold):
    # Right wall only. Exclude the other tapestry image inside the end mirror.
    sift = cv2.SIFT_create(contrastThreshold=0.012, edgeThreshold=20)
    (a, f), (b, g) = [sift.detectAndCompute(cv2.imread(str(files[k]), 0), None)
                      for k in ['cl010111210', '291811']]
    candidates = cv2.BFMatcher().knnMatch(f, g, k=2)
    pairs = [(a[m.queryIdx].pt, b[m.trainIdx].pt) for m, n in candidates
             if m.distance < threshold * n.distance and b[m.trainIdx].pt[0] > 320]
    x, y = np.float32(pairs).transpose((1, 0, 2))
    _, good = cv2.findHomography(x, y, cv2.RANSAC, 3, maxIters=15000)
    return np.hstack([x, y])[good.ravel() != 0]


def project(data):
    x, y = data[:, :2], data[:, 2:]
    assert (y[:, 0] > 320).all()
    m, _ = cv2.findHomography(x, y, 0)
    residuals = np.linalg.norm(cv2.perspectiveTransform(x[None], m)[0] - y, axis=1)
    assert np.median(residuals) < 1.5
    tl, tr, br, bl = cv2.perspectiveTransform(
        np.float64([[(0, 0), (1500, 0), (1500, 938), (0, 938)]]), m)[0]
    assert tr[1] < 0 and 300 < bl[0] < 350 and 875 < br[0] < 915
    vx, vy = m[0, 0] / m[2, 0], m[1, 0] / m[2, 0]
    print('matches', len(data), 'median error', round(np.median(residuals), 3), 'px',
          'corners', np.round([tl, tr, br, bl], 1).tolist(), 'vanishing point', round(vx, 1), round(vy, 1))
    # Approximate level camera and vertical image axes. Do not convert to absolute room coordinates.
    for name, high, low, height in [('wall left', tl[1], bl[1], 285),
                                    ('wall right', tr[1], br[1], 285),
                                    ('near', 272, 403, 55.5), ('far', 259, 332, 55.5)]:
        est = height * (low - vy) / (low - high)
        limits = [height * (b - v) / (b - t) for b, v, t in
                  product([low - 3, low + 3], [vy - 3, vy + 3], [high - 3, high + 3])]
        print(name, round(est, 1), 'cm below lens; pixel sensitivity',
              round(min(limits), 1), round(max(limits), 1))
    return np.array([tl, tr, br, bl])


if __name__ == '__main__':
    files = verify()
    points = np.array([list(r.values()) for r in read('matched')], dtype=np.float64)
    assert points.shape == (738, 4)
    original = project(points)
    if '--match' in sys.argv:
        for ratio in [0.76, 0.84, 0.92]:
            other = project(rematch(files, ratio))
            assert np.max(np.abs(other - original)) < 30


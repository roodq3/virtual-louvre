"""Compare a photographed Rohan plate with every member of the dinner service.

Run with Python, numpy and OpenCV. The narrow coloured reserves repeat less
than the central monogram, so inspect them independently of the total.
"""
import csv
import io
import os
from pathlib import Path
import sys

os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import cv2 as cv
import numpy as np

here = Path(__file__).resolve().parent
regions = [(476, 350, 163, 76), (197, 916, 110, 170), (845, 874, 111, 164), (495, 730, 172, 170)]


def features(path):
    im = cv.imread(str(path), cv.IMREAD_GRAYSCALE)
    im = cv.createCLAHE(clipLimit=2, tileGridSize=(8, 8)).apply(im)
    points, descriptors = cv.SIFT_create(contrastThreshold=0.023).detectAndCompute(im, None)
    return np.float32([k.pt for k in points]), descriptors


def compare(source, dest):
    p, d = source
    points, descriptors = features(dest)
    matches = cv.BFMatcher().knnMatch(d, descriptors, k=2)
    pairs = [a for a, b in matches if a.distance < .71 * b.distance]
    observed = np.empty((0, 2))
    if len(pairs) >= 4:
        x = p[[a.queryIdx for a in pairs]]
        y = points[[a.trainIdx for a in pairs]]
        _, mask = cv.findHomography(x, y, cv.RANSAC, 4.)
        if mask is not None:
            observed = x[mask.ravel() > 0]
    counts = [int(np.sum(np.square((observed - [u, v]) / [a, b]).sum(1) < 1))
              for u, v, a, b in regions]
    return (len(pairs), len(observed), *counts)


def score():
    cv.setNumThreads(1)
    cv.setRNGSeed(0)
    with (here/'623-rohan.csv').open(encoding='utf-8-sig', newline='') as f:
        plates = [r for r in csv.DictReader(f) if 'Assiette' in r['馆方题名']]
    out = io.StringIO(newline='')
    writer = csv.writer(out)
    writer.writerow(['藏品', 'ARK', '馆图序号', '通过比值检验', '投影内点', '上方开光', '左下开光', '右下开光', '盘心'])
    source = features(here/'schlichting/46427437.jpg')
    result = {}
    assert len(plates) == 8
    for row in plates:
        key = row['ARK']
        # Image 2 of OA 9951 5 shows the reverse only.
        views = [0, 1] if row['馆藏号'] == 'OA 9951 2' else [0]
        for i in views:
            counts = compare(source, here/'schlichting'/f'{key}-{i}.jpg')
            result.setdefault(row['馆藏号'], []).append(counts[1])
            writer.writerow([row['馆藏号'], key, i+1, *counts])
    winner = max(result, key=lambda k: max(result[k]))
    assert winner == 'OA 9951 2'
    print('Highest inlier count on both views of', winner, result[winner])
    report = here/'623-rohan-comparison.csv'
    if '--write' in sys.argv:
        report.write_bytes(out.getvalue().encode('utf-8-sig'))
    # Counters can differ between OpenCV releases. Check the identification.
    with report.open(encoding='utf-8-sig', newline='') as f:
        ranking = sorted(csv.DictReader(f), key=lambda r: int(r['投影内点']), reverse=True)
    assert len(ranking) == 9 and {r['藏品'] for r in ranking[:2]} == {winner}
    assert min(result[winner]) > max(max(m) for k, m in result.items() if k != winner)


if __name__ == '__main__':
    score()

"""Map OA 5226 feet to the woven rectangle of OA 10283, not to a presumed wall.

Default: reproduce the measurements from saved SIFT correspondences.
--match: recompute them from the study and the unmodified museum rug plate.
"""
import argparse
import base64
import csv
import hashlib
import json
from pathlib import Path

import cv2 as cv
import numpy as np

ROOT = Path(__file__).resolve().parent
PLATE = 'cl010115656'
# Actual edges omit the scan border of the 679 x 594 plate. Start at upper left.
CORNERS = [[11, 13], [666, 3], [675, 581], [1, 592]]
# OA 5226: back left, front left, front right. The table masks the last in 2016.
FEET = {'57506895': [[269, 547], [403, 596], [546, 456]],
        '46473135': [[362, 530], [324, 558]]}
# Coarse unforeshortening for feature detection only. The fit below uses the
# actual matched points in photo pixels, including points on the inside border.
GUESS = {
    '57506895': [[178, 424], [598, 327], [1120, 461], [344, 961]],
    '46473135': [[474, 491], [1043, 668], [534, 990], [39, 593]],
}
cv.setNumThreads(1)


def f32(a):
    return np.asarray(a, dtype=np.float32)


def project(matrix, points):
    return cv.perspectiveTransform(f32(points).reshape(1, -1, 2), matrix)[0]


def image(raw, digest):
    assert hashlib.sha256(raw).hexdigest() == digest
    return cv.imdecode(np.frombuffer(raw, np.uint8), cv.IMREAD_GRAYSCALE)


def match(study, rug):
    with (ROOT / '632-seen.csv').open(encoding='utf-8-sig') as stream:
        record = next(r for r in csv.DictReader(stream) if r['ARK'] == PLATE)
    art = image(rug.read_bytes(), record['SHA-256'])
    assert art.shape == (594, 679)
    data = json.JSONDecoder().raw_decode(study.read_text().split('const data=', 1)[1])[0]
    refs = {v['照片编号']: v for v in data['views']}
    sift = cv.SIFT_create(contrastThreshold=0.02)

    def features(im):
        norm = cv.createCLAHE(clipLimit=2.3, tileGridSize=(16, 16)).apply(im)
        return sift.detectAndCompute(norm, None)

    points, features_art = features(art)
    results = {}
    for k, corners in GUESS.items():
        ref = refs[k]
        raw = base64.b64decode(ref['image'].split(',', 1)[1], validate=True)
        photo = image(raw, ref['SHA-256'])
        transform = cv.getPerspectiveTransform(f32(corners), f32([[10, 14], [667, 4], [671, 582], [2, 593]]))
        keypoints, features_scene = features(cv.warpPerspective(photo, transform, (679, 594)))
        pairs = cv.BFMatcher().knnMatch(features_scene, features_art, k=2)
        good = [a for a, b in pairs if a.distance < 0.825 * b.distance]
        a = f32([keypoints[p.queryIdx].pt for p in good])
        b = f32([points[p.trainIdx].pt for p in good])
        _, mask = cv.findHomography(a, b, cv.USAC_MAGSAC, 6)
        keep = mask.ravel() == 1
        pts = project(np.linalg.inv(transform), a[keep])
        results[k] = np.hstack([pts, b[keep]])
    return results


def check(data):
    with (ROOT / '632-audit.csv').open(encoding='utf-8-sig') as stream:
        rows = {r['ARK']: r for r in csv.DictReader(stream)}
    assert rows[PLATE]['尺寸'] == 'Longueur 320 cm · Largeur 286 cm'
    assert 'Largeur 114 cm · Profondeur 64,5 cm' in rows['cl010104568']['尺寸']
    metric = cv.getPerspectiveTransform(f32(CORNERS), f32([[0, 0], [3.2, 0], [3.2, 2.86], [0, 2.86]]))
    locations = {}
    for k, pts in data.items():
        # SIFT can return more than one orientation at the same keypoint.
        pts = np.unique(pts.round(2), axis=0)
        assert len(pts) > 100
        source, target = pts[:, :2], pts[:, 2:]
        homography, _ = cv.findHomography(source, target, 0)
        predicted = project(homography, source)
        residual = np.linalg.norm(project(metric, predicted) - project(metric, target), axis=1)
        feet = project(metric @ homography, FEET[k])
        locations[k] = feet
        spans = np.linalg.norm(np.diff(feet, axis=0), axis=1)
        assert 0.43 < spans[0] < 0.65
        if len(spans) > 1:
            assert 0.91 < spans[1] < 1.14
        # Refit leaving out each occupied 150 px sector. Perturb the manually
        # read contact points by two pixels along each image axis as well.
        bins = (source // 150).astype(int)
        shifts = []
        for tile in np.unique(bins, axis=0):
            keep = np.any(bins != tile, axis=1)
            h, _ = cv.findHomography(source[keep], target[keep], 0)
            for dx in (-2, 2):
                for dy in (-2, 2):
                    perturbed = project(metric @ h, f32(FEET[k]) + [dx, dy])
                    shifts.append(np.linalg.norm(perturbed - feet, axis=1))
        print(k, 'pairs', len(data[k]), 'distinct', len(pts), 'residual, median and p90 (m)',
              np.percentile(residual, [50, 90]).round(4))
        print('feet (m)', feet.round(3), 'spans', spans.round(3),
              'max sensitivity', np.max(shifts, axis=0).round(3))
    delta = locations['46473135'] - locations['57506895'][:2]
    print('Change relative to the rug (m)', np.linalg.norm(delta, axis=1).round(3))


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--match', type=Path, help='Local cl010115656.jpg plate')
    cli.add_argument('--study', type=Path, default=ROOT.parent / 'Louvre-632-study.html')
    args = cli.parse_args()
    if args.match:
        check(match(args.study, args.match))
    else:
        with (ROOT / '632-floor.csv').open(encoding='utf-8-sig') as stream:
            table = list(csv.reader(stream))[1:]
        check({k: f32([row[1:] for row in table if row[0] == k]) for k in FEET})

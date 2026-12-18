"""Recheck sixteen painting records against the 2026 installation in room 718.

By default use the local collection. Optionally pass the folder of the
credited, unmodified primary photographs listed in 718-italian.csv.
This tool only reads images and produces no derivative images.
"""
import argparse
import csv
import hashlib
import json
from pathlib import Path

import cv2 as cv
import numpy as np

HERE = Path(__file__).resolve().parent
cv.setNumThreads(1)


def rows(filename):
    with (HERE / filename).open(encoding="utf-8-sig", newline="") as table:
        return list(csv.DictReader(table))


def band(image):
    # Compare brushwork and edges without the broad illumination gradient.
    smoothed = cv.GaussianBlur(image.astype(float), (0, 0), 1.6)
    return (smoothed - cv.GaussianBlur(smoothed, (0, 0), 8.6)).astype("float32")


def samples():
    src = cv.imread(str(HERE.parent / "public/rooms/denon718.jpg"), 0)
    assert src.shape == (911, 1500)
    corners = np.float32([[0, 0], [197, 0], [197, 197], [0, 197]])
    for row in rows("denon-studies.csv"):
        if row["照片拍摄厅"] != "718":
            continue
        points = np.float32([[row[key + "X"], row[key + "Y"]] for key in ["左上", "右上", "右下", "左下"]])
        projection = cv.getPerspectiveTransform(points, corners)
        yield row["实景细节编号"], band(cv.warpPerspective(src, projection, (198, 198)))


def align(photo, panel, ratio_x, ratio_y):
    # Three starts allow for unequal inner and outer mouldings.
    threshold = (cv.TERM_CRITERIA_COUNT | cv.TERM_CRITERIA_EPS, 18, 0.00018)
    corners = np.array([[0, 0, 1], [164, 0, 1], [164, 164, 1], [0, 164, 1]])
    best = 0.0
    for k in (1.0, 1.08, 1.16):
        sx, sy = 198 * ratio_x / 164 * k, 198 * ratio_y / 164 * k
        matrix = np.float32([[sx, 0, 99 - 82 * sx], [0, sy, 99 - 82 * sy]])
        try:
            score, warp = cv.findTransformECC(photo, panel, matrix, cv.MOTION_AFFINE, threshold, None, 3)
        except cv.error:
            continue
        projected = corners @ warp.T
        if projected.min() >= -21 and projected.max() <= 220:
            best = max(score, best)
    return best


def interior(photo, panel, rx, ry, oval):
    """Exclude reflections on the moulding when matching oblique views."""
    y, x = np.mgrid[-1:1:198j, -1:1:198j]
    area = np.hypot(x, y) < 0.77 if oval else np.maximum(abs(x) / rx, abs(y) / ry) < 0.9
    mask = np.uint8(area * 255)
    threshold = (cv.TERM_CRITERIA_COUNT | cv.TERM_CRITERIA_EPS, 20, 0.00018)
    best = 0.0
    for dx in (0, 8, 16) if oval else (0,):
        for mult in (0.94, 1, 1.06):
            sx, sy = 198 * rx * mult / 164, 198 * ry * mult / 164
            matrix = np.float32([[sx, 0, 99 - 82 * sx + dx], [0, sy, 99 - 82 * sy]])
            try:
                coeff, warp = cv.findTransformECC(photo, panel, matrix, cv.MOTION_AFFINE, threshold, mask, 5)
            except cv.error:
                continue
            if (0.8 * sx < warp[0, 0] < 1.2 * sx and 0.8 * sy < warp[1, 1] < 1.2 * sy
                    and max(abs(warp[0, 1]), abs(warp[1, 0])) < 0.13):
                best = max(best, coeff)
    return best


def rectify_oval():
    # The original sampling box is tangent to the oval on the photograph.
    # Back-project the centre in the eight-frame fit to obtain the corners
    # of its bounding rectangle in the plane of the wall.
    src = cv.imread(str(HERE.parent / "public/rooms/denon718.jpg"), 0)
    focal, cx, cy, side = 1121.106, 767.16, 511.029, 7.575
    depth = focal * side / (cx-116)
    height = (cy-214) * depth / focal
    points = []
    for x,y in ((-1,1), (1,1), (1,-1), (-1,-1)):
        z = depth + x * 2.28/2
        points.append([cx-focal*side/z, cy-focal*(height+y*3.475/2)/z])
    corners = np.float32([[0,0], [197,0], [197,197], [0,197]])
    transform = cv.getPerspectiveTransform(np.float32(points).round(1), corners)
    return band(cv.warpPerspective(src, transform, (198, 198)))


def verify(directory):
    panels = dict(samples())
    catalog = json.loads((HERE.parent / "src/rooms/italian/italianArt.json").read_text(encoding="utf-8"))
    images = {w["ark"]: HERE.parent / "public/art" / f'{w["id"]}.jpg' for w in catalog}
    masked = dict(panels)
    masked["wall718-7"] = rectify_oval()
    for row in rows("718-italian.csv"):
        path = directory / row["本地文件"] if directory else images[row["ARK"]]
        assert hashlib.sha256(path.read_bytes()).hexdigest() == row["SHA256"], path
        photo = band(cv.resize(cv.imread(str(path), 0), (164, 164), interpolation=cv.INTER_AREA))
        width = float(row["画宽m"]) / float(row["框宽m"])
        height = float(row["画高m"]) / float(row["框高m"])
        scores = sorted(((align(photo, p, width, height), key) for key, p in panels.items()), reverse=True)
        # The final four oblique views have very bright frames. Compare
        # only the interior as a second pass for all candidate positions.
        if row["ARK"] in {"cl010066805", "cl010470701", "cl010062255", "cl010067627"}:
            oval = row["馆藏号"] == "RFML.PE.2020.25.1"
            if oval:
                # The documented fresco height exceeds the outer frame height.
                # Estimate the visible aperture independently of the canvas.
                width, height = .88, .935
            scores = sorted(((max(score, interior(photo, masked[key], width, height, oval)), key)
                             for score, key in scores), reverse=True)
        print(row["ARK"], [(key, round(score, 3)) for score, key in scores[:2]])
        if row["匹配细节"]:
            assert scores[0][1] == row["匹配细节"]
            assert scores[0][0] > 0.8 and scores[0][0] - scores[1][0] > 0.4


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("photos", type=Path, nargs="?")
    verify(parser.parse_args().photos)

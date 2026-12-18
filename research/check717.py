"""Compare photographs in 717-candidates.csv against eight recorded frames.

Use the project by default, or pass a folder containing the credited original photographs, named according
to the table. No downloading, re-encoding or modification of the source images.
"""
import argparse
import hashlib
import json
from pathlib import Path

import cv2 as cv
import numpy as np

from check718 import HERE, rows, band, align, interior


def samples():
    corners = np.float32([[0, 0], [197, 0], [197, 197], [0, 197]])
    for row in rows("denon-studies.csv"):
        if row["所在厅"] != "717":
            continue
        path = HERE.parent / "public/rooms" / f'denon{row["照片拍摄厅"]}.jpg'
        view = cv.imread(str(path), 0)
        points = np.float32([[row[k+"X"], row[k+"Y"]] for k in ["左上", "右上", "右下", "左下"]])
        transform = cv.getPerspectiveTransform(points, corners)
        yield row["实景细节编号"], band(cv.warpPerspective(view, transform, (198, 198)))


def downsamples(image):
    # At grazing angles the smallest visible canvases span only about 30 pixels.
    # Apply the same comparison at all four resolutions to every candidate.
    for side in (28, 38, 56, 80):
        low = cv.resize(image, (side, side), interpolation=cv.INTER_AREA)
        yield band(cv.resize(low, (164, 164), interpolation=cv.INTER_CUBIC))


def compare(directory):
    frames = list(samples())
    records = json.loads((HERE.parent / "src/rooms/italian/italianArt.json").read_text(encoding="utf-8"))
    local = {item["ark"]: HERE.parent / "public/art" / f'{item["id"]}.jpg' for item in records}
    assignments = set()
    for row in rows("717-candidates.csv"):
        path = directory / row["本地文件"] if directory else local[row["ARK"]]
        assert hashlib.sha256(path.read_bytes()).hexdigest() == row["SHA256"], path
        samples_at_scale = list(downsamples(cv.imread(str(path), 0)))
        width = float(row["画宽m"]) / float(row["框宽m"])
        height = float(row["画高m"]) / float(row["框高m"])
        scores = []
        for key, panel in frames:
            score = max(max(align(photo, panel, width, height),
                            interior(photo, panel, width, height, False))
                        for photo in samples_at_scale)
            scores.append((score, key))
        scores.sort(reverse=True)
        print(row["ARK"], [(key, round(float(score), 3)) for score, key in scores[:2]])
        (best, key), (second, _) = scores[:2]
        match = key if best > 0.80 and best - second > 0.40 else ""
        assert match == row["匹配细节"], (row["ARK"], match)
        if match:
            assert match not in assignments
            assignments.add(match)
    assert assignments == {f"wall717-{n}" for n in (1, 2, 3, 4, 5, 7, 8)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("photos", type=Path, nargs="?")
    compare(parser.parse_args().photos)

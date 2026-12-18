"""Check the 631 evidence tables. Optionally embed six unmodified installation photographs."""
import argparse
import base64
from collections import Counter
import csv
import hashlib
from io import BytesIO
import json
from pathlib import Path
import re

from photoStudy import write

ROOT = Path(__file__).resolve().parent
LABELS = ["馆方全景", "边柜与挂毯", "早期陈列", "卷盖打开", "卷盖闭合", "蓝瓷瓶"]
COUNTS = {"291818": 26, "50509282": 9, "37213318": 20, "50509186": 3, "78757276": 4, "78757299": 3}


def rows(name):
    with (ROOT / f"631-{name}.csv").open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def unique(name, key):
    table = rows(name)
    index = {r[key]: r for r in table}
    assert len(index) == len(table)
    return index


def check(load=None):
    audit = unique("audit", "ARK")
    photos = unique("photos", "照片编号")
    readings = unique("readings", "ARK")
    points = rows("sightings")
    assert list(photos) == list(COUNTS)
    assert Counter(p["照片编号"] for p in points) == COUNTS
    assert len(audit) == len(readings) == 39 and audit.keys() == readings.keys()
    assert all("Salle 631" in r["2025年6月位置"] for r in audit.values())
    assert [r["馆藏号"] for r in audit.values() if "Salle 630" in r["复核位置"]] == ["OA 5223"]
    index = {(r["ARK"], r["复核图序"]): r for r in rows("images") if r["复核图序"]}
    seen = unique("seen", "ARK")
    assert len(index) == 147 and seen.keys() == audit.keys()
    for a, w in readings.items():
        s = seen[a]
        assert s["复核图序"] == "1"
        photo = index[a, "1"]
        assert s["馆方链接"] == photo["图片网址"] and s["署名"] == photo["复核署名"]
        assert min(int(s[x]) for x in ("图版宽像素", "图版高像素")) > 0
        assert re.fullmatch("[0-9a-f]{64}", s["SHA-256"])
        assert w["馆藏号"] == audit[a]["馆藏号"] == s["馆藏号"]
        assert w["馆方档案"] == audit[a]["馆方档案"]
        assert len(w["中文导读"]) > 30 and len(w["英文导读"]) > 80
        assert not re.search(r"偏差|估算|待核|取点|快照|误差|复核", w["中文导读"])
        w.update(位置="631 厅", 图版=s["馆方链接"], 署名=s["署名"])
    matches = set()
    coords = set()
    for p in points:
        key = p["照片编号"]
        v = photos[key]
        x, y = int(p["x"]), int(p["y"])
        assert 0 < x < int(v["宽像素"]) and 0 < y < int(v["高像素"])
        coords.add((key, x, y))
        ids = p["ARK"].split("|")
        assert len(ids) == len(set(ids))
        assert [audit[a]["馆藏号"] for a in ids] == p["馆藏号"].split("|")
        matches.update(ids)
        if p["馆藏号"] in {"OA 11348", "OA 10762"}:
            assert key == "37213318"
        if p["馆藏号"] == "OA 6557":
            assert key == "291818"
    assert len(coords) == len(points)
    assert {audit[a]["馆藏号"] for a in audit.keys() - matches} == {"OA 5223", "OA 8132", "OA 9366"}
    for key, p in photos.items():
        assert re.fullmatch("[0-9a-f]{64}", p["SHA-256"])
        if load is not None:
            from PIL import Image
            raw = load(key, p)
            assert hashlib.sha256(raw).hexdigest() == p["SHA-256"]
            with Image.open(BytesIO(raw)) as im:
                assert im.format == "JPEG" and im.size == (int(p["宽像素"]), int(p["高像素"]))
                im.verify()
            p["image"] = "data:image/jpeg;base64," + base64.b64encode(raw).decode()
    print(f"631: {len(readings)} readings, {len(seen)} plates, {len(photos)} photographs, "
          f"{len(points)} points, {len(matches)} candidate records")
    return dict(records=readings, views=list(photos.values()), points=points)


def verify_export(path):
    data = json.JSONDecoder().raw_decode(path.read_text(encoding="utf-8").split("const data=", 1)[1])[0]
    views = {p["照片编号"]: p["image"] for p in data["views"]}
    study = check(lambda k, p: base64.b64decode(views[k].split(",", 1)[1], validate=True))
    for v, label in zip(study["views"], LABELS, strict=True):
        v["标签"] = label
    assert data == study


def export(dest, loader):
    write(dest, check(loader), "631", "路易十六", "Louis XVI", "louisXVIEvidence.html.in", LABELS)
    verify_export(dest)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--photos", type=Path, help="JPEGs named by photo ID, including 291818.jpg")
    source.add_argument("--verify", type=Path, help="Check the complete embedded study, including images")
    parser.add_argument("--output", type=Path, help="Write a new standalone photo study")
    args = parser.parse_args()
    if args.output and not args.photos:
        parser.error("--output requires --photos")
    if args.verify:
        verify_export(args.verify)
    else:
        loader = None
        if args.photos:
            def loader(key, photo):
                return (args.photos / (key + ".jpg")).read_bytes()
        if args.output:
            export(args.output, loader)
        else:
            check(loader)

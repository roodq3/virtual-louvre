"""Validate room 630 and optionally build a standalone study of successive installations."""
import argparse
import base64
import csv
from collections import Counter
import hashlib
from pathlib import Path
import re

from photoStudy import write
from turkishScale import report

ROOT = Path(__file__).resolve().parent


def rows(name):
    with (ROOT / f"630-{name}.csv").open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def unique(name, key):
    table = rows(name)
    index = {r[key]: r for r in table}
    assert len(index) == len(table)
    return index


def check(folder=None):
    audit = unique("audit", "ARK")
    photos = unique("photos", "照片编号")
    readings = unique("readings", "ARK")
    points = rows("sightings")
    assert len(audit) == 28 and audit.keys() == readings.keys()
    assert Counter(p["照片编号"] for p in points) == {
        "291817": 14, "77243468": 13, "47725847": 8, "mantel": 5,
        "47725890": 2, "129249562": 1, "129249569": 2,
    }
    assert len(photos) == 7
    index = {(r["ARK"], r["复核图序"]): r for r in rows("images") if r["复核图序"]}
    seen = {(r["ARK"], r["复核图序"]): r for r in rows("seen")}
    assert len(seen) == len(rows("seen")) == 49
    for k, s in seen.items():
        assert s["馆方链接"] == index[k]["图片网址"] and s["署名"] == index[k]["复核署名"]
        assert s["馆藏号"] == audit[k[0]]["馆藏号"]
        assert re.fullmatch(r"[0-9a-f]{64}", s["SHA-256"])
        assert min(int(s[u]) for u in ["图版宽像素", "图版高像素"]) > 0
    assert seen["cl010101226", "1"]["SHA-256"] == photos["mantel"]["SHA-256"]
    numbers = {a: r["馆藏号"] for a, r in audit.items()}
    assert {n for a, n in numbers.items() if "Maisons-Laffitte" in audit[a]["复核位置"]} == {"OA 9988", "OA 9989"}
    assert {n for a, n in numbers.items() if (a, "1") not in seen} == {f"OA {i}" for i in range(9987, 9993)}
    matches = set()
    for p in points:
        v = photos[p["照片编号"]]
        assert 0 < int(p["x"]) < int(v["宽像素"])
        assert 0 < int(p["y"]) < int(v["高像素"])
        ids = p["ARK"].split("|")
        assert [numbers[a] for a in ids] == p["馆藏号"].split("|")
        matches.update(ids)
        if p["馆藏号"] == "OA 5162":
            assert p["照片编号"] in {"47725847", "77243468"}
    assert {numbers[a] for a in set(numbers) - matches} == {"OA 5260 1", "OA 5260 2"}
    for a, w in readings.items():
        assert w["馆藏号"] == numbers[a] and w["馆方档案"] == audit[a]["馆方档案"]
        assert len(w["中文导读"]) > 30 and len(w["英文导读"]) > 80
        assert not re.search(r"偏差|估算|待核|展位|快照|误差|复核", w["中文导读"])
        w["位置"] = "630 厅"
        if (a, "1") in seen:
            w["图版"] = seen[a, "1"]["馆方链接"]
            w["署名"] = seen[a, "1"]["署名"]
        else:
            assert audit[a]["旧图数"] == audit[a]["复核图数"] == "0"
            w["署名"] = "本条没有馆方单品图，见同组座椅的现场照片。"
    for key, p in photos.items():
        assert re.fullmatch("[0-9a-f]{64}", p["SHA-256"])
        if folder is None:
            continue
        from PIL import Image
        path = folder / ("_ES_5127-Panorama ret.jpg" if key == "291817" else key + ".jpg")
        raw = path.read_bytes()
        assert hashlib.sha256(raw).hexdigest() == p["SHA-256"]
        with Image.open(path) as im:
            assert im.size == (int(p["宽像素"]), int(p["高像素"]))
            im.verify()
        p["image"] = "data:image/jpeg;base64," + base64.b64encode(raw).decode()
    report()
    print(f"Verified {len(readings)} records, {len(points)} observations, {len(photos)} photographs and {len(seen)} plate references")
    return dict(records=readings, views=list(photos.values()), points=points)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--photos", type=Path, help="Folder containing all seven installation photographs")
    parser.add_argument("--output", type=Path, help="Optional new standalone HTML document")
    args = parser.parse_args()
    if args.output and not args.photos:
        parser.error("--output requires --photos")
    study = check(args.photos)
    if args.output:
        write(args.output, study, "630", "土耳其风格小室", "Cabinet turc", "turkishEvidence.html.in",
              ["镜前全景", "壁炉与台桌", "蓝色拱顶", "壁炉正面", "边椅", "吊灯", "瓷香炉"])


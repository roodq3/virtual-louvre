"""Validate the 629 evidence and build an optional, offline photo index for curators."""
import argparse
import base64
from collections import Counter
import csv
import hashlib
from pathlib import Path
import re
from grogScale import report

ROOT = Path(__file__).resolve().parent


def table(label):
    with (ROOT / f"629-{label}.csv").open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def unique(label, fields=("ARK",)):
    rows = table(label)
    result = {tuple(r[k] for k in fields) if len(fields) > 1 else r[fields[0]]: r for r in rows}
    assert len(result) == len(rows)
    return result


def check(folder=None):
    room = unique("audit")
    photos = unique("photos", ("照片编号",))
    records = unique("readings")
    chairs = unique("chairs")
    points = table("sightings")
    seen = unique("seen", ("ARK", "复核图序"))
    images = {(r["ARK"], r["复核图序"]): r for r in table("images") if r["复核图序"]}
    assert len(room) == 23 and set(room) == set(records)
    assert len(chairs) == 8 and len(set(room) & set(chairs)) == 3
    assert len(seen) == 44
    assert Counter(p["照片编号"] for p in points) == {
        "291816": 19, "67267857": 5, "67267877": 6, "67416333": 5,
    }
    for r in [*chairs.values(), *photos.values(), *seen.values()]:
        assert re.fullmatch("[a-f0-9]{64}", r["SHA-256"])
    for k, row in seen.items():
        assert row["馆方链接"] == images[k]["图片网址"]
        assert row["署名"] == images[k]["复核署名"]
        assert int(row["图版宽像素"]) > 0 and int(row["图版高像素"]) > 0
    numbers = {k: r["馆藏号"] for k, r in {**room, **chairs}.items()}
    for k in set(chairs) & set(room):
        assert chairs[k]["SHA-256"] == seen[k, "1"]["SHA-256"]
        assert chairs[k]["复核位置"] == room[k]["复核位置"]
    for p in points:
        photo = photos[p["照片编号"]]
        assert 0 < int(p["x"]) < int(photo["宽像素"])
        assert 0 < int(p["y"]) < int(photo["高像素"])
        group = p["ARK"].split("|")
        assert [numbers[key] for key in group] == p["馆藏号"].split("|")
        if not set(group) <= room.keys():
            assert set(group) <= chairs.keys() - room.keys()
            assert "仅作纹样比对" in p["核对情况"]
    for key, r in records.items():
        assert r["馆藏号"] == room[key]["馆藏号"]
        assert r["馆方档案"] == room[key]["馆方档案"]
        assert len(r["中文导读"]) > 30 and len(r["英文导读"]) > 80
        assert not re.search(r"偏差|估算|待核|展位|快照|误差|复核", r["中文导读"])
        plate = seen[key, "5" if r["馆藏号"] == "OA 6112" else "1"]
        r["图版"] = plate["馆方链接"]
        r["署名"] = plate["署名"]
        r["位置"] = "629 厅"
    if folder:
        from PIL import Image
        for name, p in photos.items():
            path = folder / ("_MG_6236.jpg" if name == "291816" else name + ".jpg")
            raw = path.read_bytes()
            assert hashlib.sha256(raw).hexdigest() == p["SHA-256"]
            with Image.open(path) as im:
                assert im.size == (int(p["宽像素"]), int(p["高像素"]))
                im.verify()
            p["image"] = "data:image/jpeg;base64," + base64.b64encode(raw).decode()
    report(folder / "_MG_6236.jpg" if folder else None)
    print(f"Verified {len(records)} records, {len(points)} observations, {len(photos)} photographs and {len(seen)} plate references")
    return dict(records=records, chairs=chairs, views=list(photos.values()), points=points)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--photos", type=Path, help="Folder containing the four images in 629-photos.csv")
    parser.add_argument("--output", type=Path, help="Write a self-contained HTML document")
    args = parser.parse_args()
    if args.output and not args.photos:
        parser.error("--output requires --photos")
    study = check(args.photos)
    if args.output:
        from photoStudy import write
        write(args.output, study, "629", "格罗格夫妇收藏", "René Grog et Marie-Louise Grog-Carven",
              "grogEvidence.html.in", ["正面全景", "左侧座椅", "右侧座椅", "早期陈列"])

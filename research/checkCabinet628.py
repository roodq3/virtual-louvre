"""Validate Salle 628 source identities, photo observations and bilingual readings."""
import argparse
import csv
import hashlib
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def read(suffix):
    with (ROOT / f"628-{suffix}.csv").open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def keyed(rows, key="ARK"):
    result = {row[key]: row for row in rows}
    assert len(result) == len(rows)
    return result


def verify_image(row, width, height, path=None):
    assert int(row[width]) > 0 and int(row[height]) > 0
    assert re.fullmatch(r"[a-f0-9]{64}", row["SHA-256"])
    if path:
        from PIL import Image

        assert hashlib.sha256(path.read_bytes()).hexdigest() == row["SHA-256"], path
        with Image.open(path) as im:
            assert im.size == (int(row[width]), int(row[height]))
            im.verify()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--photos", type=Path, help="Local copies of six room views and the additional cover")
    parser.add_argument("--covers", type=Path, help="Folder of 92 cover photographs named <ARK>.jpg")
    args = parser.parse_args()
    original = keyed(read("audit"))
    additional = keyed(read("related"))
    first = keyed([r for r in read("images") if r["复核图序"] == "1"])
    covers = keyed(read("seen"))
    assert len(original) == 92 and set(original) == set(first) == set(covers)
    assert set(additional) == {"cl010103113"} and not original.keys() & additional.keys()
    writing_box = additional["cl010103113"]
    assert "Guimet" in writing_box["2025年6月位置"]
    assert writing_box["复核位置"].endswith("Vitrine 3")
    assert writing_box["馆藏号"] == "MR 380 76" and writing_box["修订日"] == "2026-08-11"
    verify_image(writing_box, "图版宽像素", "图版高像素", args.photos and args.photos / "cl010103113.jpg")
    for ark, row in covers.items():
        assert original[ark]["馆藏号"] == row["馆藏号"]
        assert first[ark]["图片网址"] == row["馆方链接"]
        assert first[ark]["复核署名"] == row["署名"]
        verify_image(row, "图版宽像素", "图版高像素", args.covers and args.covers / f"{ark}.jpg")

    all_works = {**original, **additional}
    notes = keyed(read("readings"))
    assert set(notes) == set(all_works)
    for ark, row in notes.items():
        source = all_works[ark]
        assert row["馆藏号"] == source["馆藏号"] and row["馆方档案"] == source["馆方档案"]
        assert row["馆方档案"].endswith("/" + ark)
        assert row["中文名称"] and row["英文名称"]
        assert len(row["中文导读"]) > 20 and len(row["英文导读"].split()) >= 12
        assert not re.search(
            r"误差|复核|快照|待核|模型|坐标|图源|偏差|https?://|snapshot|placeholder|pixel",
            row["中文导读"] + row["英文导读"], flags=re.I
        )
    with (ROOT.parent / "src/core/levels.json").open(encoding="utf-8") as stream:
        zone = next(z for z in json.load(stream)["1"]["zones"] if z["n"] == "628")
    views = keyed(read("photos"), "照片编号")
    assert len(views) == 6 and views[zone["id"]]["作者或版权字段"] == zone["credit"]
    assert zone["img"].endswith("/OO140369.jpg")
    for photo_id, view in views.items():
        name = "OO140369" if photo_id == zone["id"] else photo_id
        assert view["作者或版权字段"] and view["拍摄日期"]
        verify_image(view, "宽像素", "高像素", args.photos and args.photos / f"{name}.jpg")
    points = read("sightings")
    grouped = Counter()
    touched = set()
    for point in points:
        view = views[point["照片编号"]]
        assert 0 <= int(point["x"]) < int(view["宽像素"])
        assert 0 <= int(point["y"]) < int(view["高像素"])
        ids = point["ARK"].split("|")
        assert "|".join(all_works[key]["馆藏号"] for key in ids) == point["馆藏号"]
        touched.update(ids)
        if len(ids) > 1:
            assert len(ids) == 2 and "单号" in point["核对情况"]
            grouped[point["馆藏号"]] += 1
        for key in ids:
            loc = all_works[key]["复核位置"].replace(" ", "")
            if key in additional:
                assert point["柜号"] == "7" and "旧照" in point["核对情况"]
            elif point["柜号"] != "厅":
                assert loc.endswith("Vitrine" + point["柜号"]), key
    assert len(points) == 38 and len(touched) == 34
    assert sorted(grouped.values()) == [1, 2, 2, 2, 2, 2]
    print("628 checked 92 original covers, one additional record, 93 bilingual readings, 38 observations in six views")


if __name__ == "__main__":
    main()


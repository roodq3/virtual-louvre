"""Cross-reference the red case in Olivier Ouadah's OO140222 (2014).

Run from the source tree. No network access. Supply --photo for an
optional byte check of the original room image. Coordinates refer to the
uncropped plate. Pixel to centimetre factors apply only at object depth.
"""
from pathlib import Path
from hashlib import sha256
from statistics import median
import argparse
import csv
import re

ROOT = Path(__file__).resolve().parent
ROOM = "https://collections.louvre.fr/media/room_image/OO140222.jpg"
CREDIT = "© 2014 Musée du Louvre, Dist. GrandPalaisRmn / Olivier Ouadah"
DIGEST = "e0c7dbf692c551a17e9e3e73eae22f519c341ce8a58a88c58d917091e43f70a0"
# Full image x,y centre and visible top and bottom edges. The arrow pairs in
# an inventory set are deliberately not disambiguated by proximity.
DETAILS = [
    ("6572", 1108, 717, 681, 754, "Diamètre", "上方圆盘，中心蓝旗上有黄色标志，马队下方绿地呈斜线", 141956113),
    ("7783", 1031, 785, 761, 809, "Diamètre", "左上圆盘，红绿花束占据盘心，外圈有间隔花饰", 0),
    ("3793", 1187, 786, 762, 810, "Diamètre", "右上圆盘，底部伸出的长枝及顶部圆徽", 49506122),
    ("3841", 1107, 806, 775, 837, "Hauteur", "中轴长颈梨形瓶，腹部四面有深色花饰", 0),
    ("7791", 1108, 863, 848, 878, "Profondeur", "瓶下小方盘，折角轮廓，盘内右侧有方形楼阁", 48408168),
    ("3842", 1029, 870, 839, 901, "Hauteur", "左下纵置八角饰板，花枝从下缘向上延伸", 0),
    ("6582", 1187, 865, 840, 891, "Diamètre", "右下深色地圆盘，五处浅色开光。按文字和直径比对，缺单件照", 0),
    ("3835", 1108, 917, 895, 939, "Hauteur", "带高背和细栏杆的书写具，前排有圆形容器", 0),
    ("3792", 1107, 972, 950, 994, "Profondeur", "最下层横盘，四角缩进，两侧有斜方格开光", 48532530),
    ("3847 A|3847 B", 1048, 968, 942, 994, "Hauteur", "成对扁瓶左点，颈部两侧小耳，腹部绘人物", 0),
    ("3847 A|3847 B", 1170, 969, 943, 995, "Hauteur", "成对扁瓶右点，颈部两侧小耳，腹部绘人物", 0),
]


def read(name):
    with (ROOT / name).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def dimension(row, kind):
    return float(re.search(r"(?:^| · )" + kind + r" ([0-9,]+) cm", row["尺寸"])[1].replace(",", "."))


def check(write=False, photo=None):
    if photo:
        assert sha256(photo.read_bytes()).hexdigest() == DIGEST
    entries = {a["馆藏号"]: a for a in read("605-audit.csv") if a["2025年6月位置"].endswith(", Vitrine 24")}
    assert len(entries) == 13
    covers = {r["ARK"]: r["图片网址"] for r in read("605-images.csv") if r["复核图序"] == "1"}
    rows, scales, identified = [], [], set()
    for number, x, y, top, bottom, axis, clue, extra in DETAILS:
        keys = ["OA " + part for part in number.split("|")]
        identified.update(keys)
        plates = [entries[k] for k in keys]
        sizes = [dimension(a, axis) for a in plates]
        measure = sum(sizes) / len(sizes)
        assert 0 < x < 2200 and 0 < top < y < bottom < 1468
        assert abs((top + bottom) / 2 - y) <= 1
        assert all(a["复核位置"] == plates[0]["复核位置"] for a in plates)
        status = plates[0]["复核位置"].split(", ")[-1]
        assert status in ("Vitrine 24", "non exposé")
        basis = "成对，顺序未定" if len(keys) > 1 else "图像候选" if number != "6582" else "文字与尺度候选"
        if number != "6582":
            scales.append(measure / (bottom - top))
        rows.append([
            " | ".join(keys), " | ".join(p["ARK"] for p in plates), basis, status,
            f"{x},{y}", f"{100*x/2200:.2f},{100*y/1468:.2f}", f"{top}–{bottom}",
            axis, " | ".join(f"{v:g}" for v in sizes), f"{measure/(bottom-top):.3f}", clue,
            "https://commons.wikimedia.org/?curid=" + str(extra) if extra else "",
            " | ".join(p["馆方档案"] for p in plates),
            " | ".join(covers.get(p["ARK"], "") for p in plates), ROOM, CREDIT,
        ])
    assert set(entries) - identified == {"OA 7792", "OA 3834"}
    assert len({row[4] for row in rows}) == len(identified) == 11
    assert sum(row[3] == "non exposé" for row in rows) == 6
    assert entries["OA 6582"]["ARK"] not in covers
    assert .67 < min(scales) < median(scales) < max(scales) < .80
    dest = ROOT / "605-case24.csv"
    if write:
        with dest.open("w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f)
            w.writerow(["馆藏号", "ARK", "辨认依据", "复核位置", "全图中心像素", "全图百分比", "顶底像素",
                        "量取方向", "登记厘米", "厘米每像素", "线索", "补充实景", "馆方档案", "单件首图",
                        "2014年厅照", "照片署名"])
            w.writerows(rows)
    assert rows == [list(r.values()) for r in read(dest.name)]
    print("2014, 605, case 24, 11 positions. Independent cm/px range and median",
          *(round(x, 4) for x in (min(scales), max(scales), median(scales))))



# Coordinates on 500 px Wikimedia copies. Columns are independent of
# the scale factor of the 24th case. The second view looks back from
# the other end and should not be flipped horizontally.
ANGLES = {
    78729346: ("2019-03-29", "Tangopaso", "Public domain", 667,
               "d7e74fd5a5892dae55cf798828e971049fa5a2567cc46e15304d47ccb5ecc2db", [
        ("OA 2610", 329, 436, "近处秋，葡萄冠和右肩橙色衣褶"),
        ("OA 2611", 77, 447, "远处冬，下垂的白色胡须和头巾"),
        ("INV 20030", 320, 84, "天顶画，云层右侧的弧形建筑与雕花内框"),
    ]),
    78729394: ("2019-03-29", "Tangopaso", "Public domain", 667,
               "4250a7d48a8022eb714e86847dd150751c76fedea781d309d489a1cd5a062edc", [
        ("OA 2609", 71, 402, "近处夏，尖麦穗冠和黄褐色衣褶，面朝右"),
        ("OA 2608", 282, 433, "远处春，花环和绿色衣褶，受前景展柜局部遮挡"),
        ("INV 20030", 118, 60, "天顶画，画中弧形建筑在画面左上方"),
    ]),
    90173428: ("2019-09-25", "Cheng-en Cheng", "CC BY-SA 2.0", 333,
               "b27b6c9fbe465a2156ea7226c917132d0bef7c39a1b08213da919c9aef05f12d", [
        ("MR 2257|MR 2258", 109, 82, "高处一对绿彩扁壶，影像右缘仅见另一只局部，顺序待核"),
        ("OA 1272", 110, 248, "深蓝底长流执壶，细长卷柄，壶嘴指向照片右侧"),
        ("OA 1288", 187, 250, "左侧蓝底白色盾徽，外圈为向心叶纹"),
        ("OA 12877", 318, 183, "中央青花大盘，树在左，三人坐于右侧亭中，盘边为连续涡卷"),
        ("OA 1284", 441, 253, "右侧小盘，中央圆框与头巾人物，边沿为蔓草"),
    ]),
}


def check_angles(write=False, folder=None):
    inventory = {a["馆藏号"]: a for a in read("605-audit.csv")}
    rows, seen = [], set()
    for key, (date, by, license, height, digest, marks) in ANGLES.items():
        if folder:
            assert sha256((folder / f"{key}.jpg").read_bytes()).hexdigest() == digest
        for tag, x, y, clue in marks:
            assert 0 < x < 500 and 0 < y < height
            assert (key, x, y) not in seen
            seen.add((key, x, y))
            objects = [inventory[n] for n in tag.split("|")]
            for o in objects:
                if key == 90173428:
                    assert o["2025年6月位置"].endswith(", Vitrine 2") and o["复核位置"].endswith(", Vitrine 2")
                elif tag.startswith("OA "):
                    assert o["复核位置"] == "non exposé"
                else:
                    assert "Salle 605" in o["复核位置"]
            rows.append([date, f"https://commons.wikimedia.org/?curid={key}", by, license, tag,
                         " | ".join(a["ARK"] for a in objects), f"{x},{y}",
                         f"{100*x/500:.2f},{100*y/height:.2f}", f"500 × {height}",
                         clue, objects[0]["复核位置"], digest])
    assert len(rows) == 11
    if write:
        with (ROOT / "605-angles.csv").open("w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f)
            w.writerow(["日期", "照片", "作者", "许可", "馆藏号", "ARK", "取样中心像素",
                        "百分比", "取样图像素", "图中细节", "复核位置", "取样图SHA256"])
            w.writerows(rows)
    assert rows == [list(r.values()) for r in read("605-angles.csv")]
    print("2019, 605, 3 views and 11 reference points")




def check_room_scale(write=False):
    """Cross-check the scale at the niches and at the red display case.

    No perspective fit between those two depths. The camera heights are
    compared after independent calibrations. Side lengths derive from
    the room polygon and retain its limitations.
    """
    objects = {r["馆藏号"]: r for r in read("605-audit.csv")}
    # Coordinates measured on the original 2200 x 1468 room view.
    winter = dimension(objects["OA 2611"], "Hauteur") / (1268 - 757)
    autumn = dimension(objects["OA 2610"], "Hauteur") / (1284 - 757)
    near = (winter + autumn) / 2
    case = median(float(row["厘米每像素"]) for row in read("605-case24.csv")
                  if row["馆藏号"] != "OA 6582")
    assert "Hauteur avec accessoire 2,51 m" in objects["INV 4464 bis"]["尺寸"]
    side = 251 / (857 - 524)
    # Intersection of the two sloping rails in image space.
    a = (479 - 16) / 742
    b = (476 - 18) / (1470 - 2199)
    vanishing_x = (18 - 2199 * b - 16) / (a - b)
    horizon = 16 + a * vanishing_x
    depth_near = near * (1310 - horizon)
    depth_case = case * (1060 - horizon)
    assert abs(depth_case - depth_near) < 18
    width = (164.7 - 143.3) * 65
    width_photo = (vanishing_x - 239) * side * 2
    assert abs(width_photo - width) < 155
    measures = [
        ("高度标尺", "冬 OA 2611", "757 至 1268", winter, "厘米/像素", "冠顶至台足，底板另计"),
        ("高度标尺", "秋 OA 2610", "757 至 1284", autumn, "厘米/像素", "冠顶至台足，底板另计"),
        ("前排龛间距", "两件胸像中轴", "536 至 1688", near * (1688 - 536), "厘米", "前排均值定标"),
        ("前排净距", "内侧两条竖框", "857 至 1365", near * (1365 - 857), "厘米", "与龛中心有进深差"),
        ("单侧前排宽", "秋季一侧", "1365 至 1970", near * (1970 - 1365), "厘米", "连转角突出部分"),
        ("前排外沿高", "秋季一侧", "481 至 1317", near * (1317 - 481), "厘米", "顶线外沿到地板"),
        ("中央柜红色开口", "十处尺度中位数", "994 至 1224", 230 * case, "厘米", "不含边框"),
        ("中央柜外沿高", "红色柜", "558 至 1060", 502 * case, "厘米", "柜中器物定标"),
        ("取景中线", "两侧上檐消失点", "两组直线交点", horizon, "像素", "原幅顶部为零"),
        ("取景高度", "前排基部", "地面纵坐标 1310", depth_near, "厘米", "仅校核照片，非漫游眼高"),
        ("取景高度", "中央柜基部", "地面纵坐标 1060", depth_case, "厘米", "两次估计使用不同深度"),
        ("横向宽度", "INV 4464 bis 左墙含框高", "524 至 857，右边缘横坐标 239",
         width_photo, "厘米", "假设视点居中，侧墙边框与画布有厚度差"),
        ("横向宽度", "馆方平面图 1_68", "143.3 至 164.7", width, "厘米", "假设照片朝西，横向为南北"),
    ]
    rows = [[a, b, c, f"{size:.3f}", unit, note] for a, b, c, size, unit, note in measures]
    if write:
        with (ROOT / "605-scale.csv").open("w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f)
            w.writerow(["量取对象", "标定依据", "取样范围", "估计值", "单位", "限制"])
            w.writerows(rows)
    assert rows == [list(r.values()) for r in read("605-scale.csv")]
    print("Checked", len(rows), "estimates at two depths, camera heights in cm",
          round(depth_near), round(depth_case))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--write", action="store_true")
    parser.add_argument("--photo", type=Path)
    parser.add_argument("--angles", type=Path)
    args = parser.parse_args()
    check(args.write, args.photo)
    check_angles(args.write, args.angles)
    check_room_scale(args.write)

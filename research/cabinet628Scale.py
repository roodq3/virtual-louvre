"""Local vertical scales in the frontal 2014 Louvre photograph OO140369.
Pixel coordinates refer to the original 2200 × 1499 file, with y increasing down.
No attempt is made to infer positions in depth from a single photograph.
"""
import csv
import re
from decimal import Decimal
from statistics import median

from checkCabinet628 import ROOT, keyed, read

# Each height is read from the catalogue. Identical pairs remain unordered.
# Each segment crosses a single object. The other objects establish scale independently.
SEGMENTS = (
    ("7", "MR 380 86", 418, 806, 964),
    ("7", "MR 380 84|MR 380 85", 278, 931, 1094),
    ("7", "MR 380 84|MR 380 85", 548, 936, 1087),
    ("1", "OA 11172", 955, 1159, 1223),
    ("1", "MR 380 33", 1207, 1181, 1227),
    ("1", "OA 14 1|OA 14 2", 1029, 971, 1028),
    ("1", "OA 14 1|OA 14 2", 1145, 972, 1028),
    ("1", "OA 6619", 1086, 864, 923),
    ("3", "OA 10907", 1668, 906, 1050),
    ("3", "OA 15", 1835, 858, 982),
    ("3", "OA 5343", 1651, 1112, 1244),
    ("3", "OA 5328", 1842, 1113, 1258),
)

# cabinet, shelf position, y of shelf, y of local object support at cabinet base
SHELVES = (
    ("7", "左壶架", 1095, 1261),
    ("7", "右壶架", 1088, 1261),
    ("7", "亭架", 964, 1261),
    ("1", "双杯架", 1029, 1226),
    ("1", "盖杯架", 923, 1226),
    ("3", "香炉架", 1051, 1244),
    ("3", "长盆架", 983, 1258),
)


def estimates():
    records = keyed(read("audit"), "馆藏号")
    points = read("sightings")
    scales = {"7": [], "1": [], "3": []}
    for case, inventory, x, top, base in SEGMENTS:
        ids = set(inventory.split("|"))
        assert any(
            p["柜号"] == case and p["照片编号"] == "291815" and
            set(p["馆藏号"].split("|")) == ids and abs(int(p["x"]) - x) < 20 and
            top <= int(p["y"]) <= base for p in points
        ), inventory
        heights = {
            Decimal(re.match(r"Hauteur ([\d,]+) cm", records[k]["尺寸"])[1].replace(",", "."))
            for k in ids
        }
        assert len(heights) == 1
        scales[case].append((base - top) / heights.pop())
    for case, label, shelf, slab in SHELVES:
        r = scales[case]
        # Allow 4 px at each end of the differences in addition to scale variation.
        delta = slab - shelf
        yield [case, label, shelf, slab, len(r), f"{median(r):.3f}", f"{delta/median(r):.1f}",
               f"{(delta-8)/max(r):.1f}", f"{(delta+8)/min(r):.1f}"]


if __name__ == "__main__":
    import sys

    dest = ROOT / "628-heights.csv"
    rows = list(estimates())
    labels = "柜号 层板 层板y 底部承托y 参照数 像素每厘米中位数 相对高度厘米 下限厘米 上限厘米".split()
    if sys.argv[1:] == ["--write"]:
        with dest.open("w", newline="", encoding="utf-8-sig") as f:
            w = csv.writer(f)
            w.writerow(labels)
            w.writerows(rows)
    assert read("heights") == [dict(zip(labels, map(str, row))) for row in rows]
    print("628 checked 12 vertical references and seven shelf height estimates")


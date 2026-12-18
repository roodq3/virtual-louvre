"""Group the Louvre's 2025 Visconti locations without treating a case as an exact spot."""
from pathlib import Path
from collections import defaultdict, Counter
import csv
import re

ROOT = Path(__file__).resolve().parent.parent
REPORT = ROOT / 'research' / 'visconti-locations.csv'


def collect():
    groups = defaultdict(list)
    with (ROOT / 'reports/Louvre-Denon-B1-audit.csv').open(encoding='utf-8-sig', newline='') as stream:
        for line in csv.DictReader(stream):
            area = line['模型图区'].lstrip("'")
            if area not in ('-1_27', '-1_29', '-1_30'):
                continue
            room = line['历史厅号']
            floor = re.search(r'Niveau (-?\d+)',line['2025 年 6 月展厅原文'])[1]
            location = line['2025 年 6 月位置原文'].split(', ')[-1]
            if location.startswith('['):
                location = '仅厅号'
            groups[(room, floor, area, location)].append(line)
    return groups


def order(key):
    room, _, _, label = key
    num = re.search('[0-9]+', label)
    return room, int(num[0]) if num else 0, label


def write():
    data = collect()
    rooms = Counter()
    with REPORT.open('w',encoding='utf-8-sig',newline='') as stream:
        out = csv.writer(stream)
        out.writerow(['历史厅号','馆藏标高','图层索引','馆方位置原文末段','条目数',
                      '复查结果分布','样本馆藏号','全部 ARK','样本条目'])
        for key in sorted(data, key=order):
            rows = data[key]
            rooms[key[0]] += len(rows)
            changes = Counter(r['复查结果'] for r in rows)
            counts = ' / '.join(f'{name} {count}' for name,count in sorted(changes.items()))
            out.writerow([key[0],key[1],"'"+key[2],key[3],len(rows),counts,
                          ' / '.join(r['馆藏号'] for r in rows[:3]),
                          ' '.join(r['ARK'] for r in rows), rows[0]['馆方条目']])
    assert rooms == {'185':519,'186':2,'187':2}
    assert len({r['ARK'] for group in data.values() for r in group}) == 523
    print(len(data),dict(rooms))


if __name__ == '__main__':
    write()

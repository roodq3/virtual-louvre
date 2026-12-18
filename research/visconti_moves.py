"""Report later room assignments without moving any object in the historical reconstruction."""
import csv
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def changes():
    with (ROOT / 'reports/Louvre-Denon-B1-audit.csv').open(encoding='utf-8-sig', newline='') as stream:
        rows = [row for row in csv.DictReader(stream) if row['历史厅号'] == '185']
    assert len(rows) == 519
    notes = json.loads((ROOT / 'src/rooms/lower/lowerNotes.json').read_text(encoding='utf-8'))
    levels = json.loads((ROOT / 'src/core/levels.json').read_text(encoding='utf-8'))
    seen = set()
    for row in rows:
        m = re.search(r'Salle (\d+), .*? (\w+), Niveau (-?\d+)', row['复查展厅原文'])
        if not m or m[1] == row['历史厅号']:
            continue
        number, wing, floor = m.groups()
        candidates = [z for z in levels[floor]['zones'] if z['n'] == number and z['wing'] == wing]
        if len(candidates) != 1:
            raise ValueError('Ambiguous room in later notice for ' + row['ARK'])
        key = row['ARK']
        assert key not in seen
        seen.add(key)
        zone = candidates[0]
        yield [key, row['馆藏号'], *notes[key]['title'], row['2025 年 6 月位置原文'],
               number, row['复查位置原文'], row['馆方修订日期'], row['核对日期'],
               row['档案参数'], f"?room={zone['id']}&floor={floor}", row['馆方条目'], zone['img']]


if __name__ == '__main__':
    batch = sorted(changes(), key=lambda line: (line[5], line[6], line[0]))
    with (ROOT / 'research/visconti-moves.csv').open('w', encoding='utf-8-sig', newline='') as stream:
        writer = csv.writer(stream, quoting=csv.QUOTE_ALL)
        writer.writerow(['ARK', '馆藏号', '中文题名', '英文题名', '历史柜组', '复查厅号', '复查位置原文',
                         '馆方修订日期', '核对日期', '作品图录参数', '复查展厅参数', '馆方条目', '复查厅照'])
        writer.writerows(batch)
    print(len(batch), Counter(line[5] for line in batch))

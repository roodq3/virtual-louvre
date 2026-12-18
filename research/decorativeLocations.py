"""Index later positions of the ARKs in the June 2025 Sully sample.

Rooms omitted from the sample may have sent additional objects here.
This ledger records changes to the identified ARKs only. It never promotes
a catalogue location to a photographed position in the visitor scene.
"""
import argparse
from collections import Counter
import csv
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
SAMPLES = {626: 1727, 632: 2059}
UNCHANGED, DEPT, DETAIL, MOVED, OFF, OTHER = (
    '原位置不变', '部门标记变化', '同厅位置文字变化', '不同厅号', '未展出', '馆外地点')
HEAD = ['历史厅号或平台ID', '更新厅号或平台ID', '类别', 'ARK', '馆藏号', '原题',
        '2025年6月位置', '复核位置', '较新图数', '复核日', '馆方档案']


def number(text):
    match = re.search(r'\bSalle (\d+)\b', text)
    if match:
        return match[1]
    if 'Pavillon Sully, palier du premier étage' in text:
        return '232197'
    return ''


def classify(old, new):
    if old == new:
        return UNCHANGED
    if new == 'non exposé':
        return OFF
    if not number(new):
        assert '(France)' in new, new
        return OTHER
    if number(old) != number(new):
        return MOVED
    if old.replace('[OArt]', '[-/OArt]') == new:
        return DEPT
    return DETAIL


def collect(scope):
    done = set()
    for zone in scope:
        with (HERE / f'{zone}-audit.csv').open(encoding='utf-8-sig', newline='') as file:
            for r in csv.DictReader(file):
                key = r['ARK']
                before, after = r['2025年6月位置'], r['复核位置']
                assert number(before) == zone, (zone, before)
                assert key not in done
                done.add(key)
                yield [zone, number(after), classify(before, after), key, r['馆藏号'],
                       r['题名'], before, after, r['复核图数'], r['复核日'], r['馆方档案']]


def verify(name, contents, write):
    path = HERE / name
    if write:
        with path.open('w', encoding='utf-8-sig', newline='') as out:
            csv.writer(out).writerows(contents)
    with path.open(encoding='utf-8-sig', newline='') as file:
        assert list(csv.reader(file)) == contents
    print(name, len(contents)-1)


def compare(end, expected, write):
    scope = [str(i) for i in range(600, end+1)] + ['232197']
    rows = list(collect(scope))
    changes = sorted([r for r in rows if r[2] != UNCHANGED], key=lambda r: (r[1] or '~', r[0], r[3]))
    totals = Counter(r[2] for r in rows)
    assert len(rows) == expected, len(rows)
    print(len(rows), totals)
    by_room = [['厅号或平台ID', '快照条目', UNCHANGED, DEPT, DETAIL, MOVED, OFF, OTHER,
                '样本中调入', '复核后仍在本厅及调入', '其中有图片引用']]
    for z in scope:
        older = [r for r in rows if r[0] == z]
        current = [r for r in rows if r[1] == z]
        counts = Counter(r[2] for r in older)
        incoming = sum(r[0] != z for r in current)
        assert len(current) == counts[UNCHANGED] + counts[DEPT] + counts[DETAIL] + incoming
        by_room.append([z, str(len(older)), *[str(counts[c]) for c in (UNCHANGED, DEPT, DETAIL, MOVED, OFF, OTHER)],
                        str(incoming), str(len(current)), str(sum(int(r[8]) > 0 for r in current))])
    verify(f'600-{end}-relocations.csv', [HEAD, *changes], write)
    verify(f'600-{end}-summary.csv', by_room, write)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    for end, expected in SAMPLES.items():
        compare(end, expected, args.write)

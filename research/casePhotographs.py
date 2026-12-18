"""Project dated cabinet observations into photograph coordinates only."""
import hashlib
import json
import sys
from craftReadings import read, root

subjects = {
    '11': ['玻璃与釉陶', 'Glass and faience'],
    '12': ['金属工艺', 'Metalwork'],
    '2': ['金饰与小像', 'Gold and figures'],
    '3': ['木雕', 'Wood carving'],
    '4': ['石刻造像', 'Stone figures'],
    '6': ['彩珠与玻璃', 'Beads and glass'],
}
counts = {'2': 8, '3': 7, '4': 6, '6': 13, '11': 100, '12': 31}
sets = {
    '11': ('cl010031211', [
        ('19106481', '玻璃与镶嵌', 'Glass and inlays'),
        ('19106479', '釉陶与小像', 'Faience and figurines'),
        ('389296', '沙布提俑', 'Shabtis'),
        ('68405131', '护身符', 'Amulets'),
    ]),
    '2': ('cl010005676', [('19106537', *subjects['2'])]),
    '3': ('cl010005871', [('19106495', *subjects['3'])]),
    '4': ('cl010013297', [('19106490', *subjects['4'])]),
    '6': ('cl010011112', [('19106506', *subjects['6'])]),
    '12': ('cl010006930', [
        ('19106476', '金属雕塑', 'Metal sculpture'),
        ('19106478', '金饰与杯盏', 'Goldwork and cups'),
        ('19106477', '器具与配饰', 'Implements and ornaments'),
    ]),
}
licences = {'CC BY-SA 3.0 fr': '3.0/fr', 'CC BY-SA 3.0': '3.0', 'CC BY-SA 4.0': '4.0'}


def build():
    albums = {}
    words = json.loads((root / 'src/rooms/crafts/craftReadings.json').read_text(encoding='utf-8'))
    seen = set()
    for case, (first, series) in sets.items():
        group = '2346' if case in ('2', '3', '4', '6') else case
        if group == '2346':
            import csv
            with (root / 'research/334-evidence.csv').open(encoding='utf-8-sig', newline='') as f:
                sources = list(csv.DictReader(f))
        else:
            sources = read(case, 'evidence')
        photos = {p['页面编号']: p for p in sources}
        records = {p['ARK']: p for p in read(group, 'audit')}
        anchors = read(group, 'observations')
        plates = []
        for key, zh, en in series:
            p = photos[key]
            path = '/rooms/install' + key + '.jpg'
            assert hashlib.sha256((root / 'public' / path[1:]).read_bytes()).hexdigest() == p['SHA-256']
            points = []
            for row in anchors:
                if row['参照图编号'] != key or row['把握'] == '待核' or row['复核分类'] != '同厅':
                    continue
                assert row['展柜'] == case
                ark = row['ARK']
                record = records[ark]
                assert ark in words and ark not in seen
                assert record['复核分类'] == '同厅' and record['复核位置'].endswith('Vitrine ' + case)
                assert record['2025年6月位置'] == record['复核位置']
                width, height, x, y, l, t, r, b = (int(row[k]) for k in
                    ('参照宽', '参照高', '取点横', '取点纵', '左', '上', '右', '下'))
                assert width * int(p['高']) == height * int(p['宽'])
                assert 0 <= l < x < r <= width and 0 <= t < y < b <= height, row
                if points:
                    assert dimensions == [width, height]
                dimensions = [width, height]
                points.append([ark, x, y, l, t, r, b])
                seen.add(ark)
            assert points
            points.sort(key=lambda a: (a[2], a[1]))
            plates.append(dict(file=path, title=[zh, en], size=dimensions, points=points,
                               source=p['出处'], author=p['摄影'], license=p['许可'],
                               terms='https://creativecommons.org/licenses/by-sa/' + licences[p['许可']] + '/',
                               date='' if p['日期'] == '不详' else p['日期']))
        assert sum(len(v['points']) for v in plates) == counts[case]
        assert first in {v[0] for v in plates[0]['points']}
        albums['334-' + case] = dict(first=first, title=subjects[case], plates=plates)
    assert len(seen) == 165
    return albums


if __name__ == '__main__':
    file = root / 'src/catalog/casePhotographs.json'
    data = json.dumps(build(), ensure_ascii=False, indent=2) + '\n'
    if sys.argv[1:] == ['--write']:
        file.write_text(data, encoding='utf-8')
    assert file.read_text(encoding='utf-8') == data
    print('Room 334 checked, 11 photographs and 165 distinct object links')


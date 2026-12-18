"""Check photo coordinates and object links against the room audit."""
from pathlib import Path
from collections import Counter
import csv

root = Path(__file__).resolve().parent


def verify_photos(room, size, frames, observations, write=False):
    with (root / f'{room}-audit.csv').open(encoding='utf-8-sig', newline='') as f:
        obj = {x['馆藏号']: x for x in csv.DictReader(f)}
    assert len(obj) == size
    assert frames.keys() == observations.keys()
    rows = [['摄于', '照片页', '摄影', '许可', '类别', '馆藏号或组', 'ARK', '照片点位百分比', '识别与限制', '馆方档案']]
    count = Counter()
    for page, (date, author, license_name, width, height) in frames.items():
        link = 'https://commons.wikimedia.org/?curid=' + str(page)
        used = set()
        for group, status, points, note in observations[page]:
            ids = group.split('|')
            assert not used.intersection(ids) and len(ids) == len(set(ids))
            if status in {'组内一件', '组内候选'}:
                assert len(ids) == 2 and len(points) == 1
            else:
                assert len(ids) <= len(points)
            used.update(ids)
            for name in ids:
                assert f'Salle {room}' in obj[name]['复核位置']
            assert all(0 < x < width and 0 < y < height for x, y in points)
            marks = ' | '.join(f'{x/width*100:.2f},{y/height*100:.2f}' for x, y in points)
            rows.append([date, link, author, license_name, status, ' | '.join(ids),
                         ' | '.join(obj[k]['ARK'] for k in ids), marks, note,
                         ' | '.join(obj[k]['馆方档案'] for k in ids)])
            count.update(ids)
    dest = root / f'{room}-dated-views.csv'
    if write:
        with dest.open('w', encoding='utf-8-sig', newline='') as f:
            csv.writer(f).writerows(rows)
    with dest.open('r', encoding='utf-8-sig', newline='') as f:
        assert list(csv.reader(f)) == rows
    print(len(frames), 'photographs,', len(rows) - 1, 'observations,', len(count), 'inventory numbers incl. candidates')

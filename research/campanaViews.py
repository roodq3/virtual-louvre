"""Rebuild the supplementary plate list from the nine paired inventories.

One negative can occur under /large/ and /original/. Only accept a new
photograph for the same ARK, never transfer it to a different object.
"""
import csv
from collections import defaultdict
from pathlib import Path
import json
import re
import sys


def derive(rooms):
    objects = defaultdict(list)
    known = defaultdict(set)
    first = set()
    enrolled = set()
    for n in rooms:
        with Path('research', f'{n}-images.csv').open(encoding='utf-8-sig', newline='') as f:
            for ark, old, new, url, _, credit in list(csv.reader(f))[1:]:
                assert re.fullmatch(r'https://collections\.louvre\.fr/media/cache/(?:large|original)/[0-9]+/[0-9]+/[0-9]+_OG\.JPG', url), url
                plate = url.rsplit('/', 1)[1]
                if old:
                    known[plate].add(ark)
                    first.add(ark)
                if new:
                    assert credit.strip()
                    objects[ark].append((int(new), plate, url, credit))
    more = {}
    for ark, rows in sorted(objects.items()):
        for _, key, url, credit in sorted(rows):
            if known[key]:
                assert ark in known[key], (ark, key, known[key])
                continue
            if (ark, key) in enrolled:
                continue
            more.setdefault(ark, []).append({'url': url, 'credit': credit})
            enrolled.add((ark, key))
    print(len(enrolled), 'additional photographs in', len(more), 'records,', len(more.keys()-first), 'newly illustrated')
    return json.dumps(more, indent=2, ensure_ascii=False) + '\n'


if __name__ == '__main__':
    path = Path('src/rooms/campana/campanaViews.json')
    data = derive(range(651, 660))
    if '--write' in sys.argv:
        path.write_text(data, encoding='utf-8')
    assert path.read_text(encoding='utf-8') == data


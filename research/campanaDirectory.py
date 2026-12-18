"""Check the dated room and case index against the unmodified June 2025 snapshot."""
import collections
import gzip
import json
import re
import sys
from pathlib import Path

def directory():
    with gzip.open('public/archive.json.gz') as fp:
        catalog = json.load(fp)
    assert catalog['edition'] == '2025-06'
    refs = collections.Counter(r['ref'] for r in catalog['rows'])
    out = collections.defaultdict(list)
    for i, p in enumerate(catalog['places']):
        match = re.search(r'Salle (65[1-9]) - Galerie Campana ([IVABCD]+)[^,]*(?:, (.*))?$', p['location'])
        if not match:
            continue
        room, _, place = match.groups()
        out[room].append([i, place or '', refs[i]])
    for places in out.values():
        places.sort(key=lambda r: (int((re.findall(r'\d+', r[1]) or [999])[0]), r[1]))
    assert len(out) == 9 and sum(sum(r[2] for r in rows) for rows in out.values()) == 2796
    return json.dumps(out, ensure_ascii=False, sort_keys=True, indent=2) + '\n'

if __name__ == '__main__':
    path = Path('src/rooms/campana/campanaBays.json')
    result = directory()
    if '--write' in sys.argv:
        path.write_text(result)
    assert result == path.read_text()
    print('Verified', sum(map(len, json.loads(result).values())), 'display groups')


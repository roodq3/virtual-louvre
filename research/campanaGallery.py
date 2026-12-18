"""Validate the evidence associated with the Campana readers in the main gallery."""
import csv
import gzip
import hashlib
import json
from pathlib import Path

from campanaDirectory import directory
from component_path import component_path


def rows(file):
    with Path('research', file + '.csv').open(encoding='utf-8-sig', newline='') as f:
        yield from list(csv.reader(f))[1:]


def data(file):
    return json.loads(component_path(file + '.json').read_bytes())


def check(folder, file, sha):
    raw = Path('public', folder, file + '.jpg').read_bytes()
    assert hashlib.sha256(raw).hexdigest() == sha, file
    assert raw.startswith(b'\xff\xd8')


def verify():
    photos, updates, readings, plates = [data('campana' + key) for key in ('Photos', 'Updates', 'Notes', 'Plates')]
    covers = data('roomImages')
    with gzip.open('public/archive.json.gz') as src:
        index = json.load(src)
    archive = {r['ark']: r for r in index['rows']}
    assert json.loads(directory()) == data('campanaBays')
    print('June 2025 groups verified')
    ids, files, objects, checked = set(), set(), set(), set()

    def match(ark, n, prev, loc, date):
        w = archive[ark]
        assert index['places'][w['ref']]['location'] == prev and f'Salle {n} ' in prev
        assert (updates[ark]['location'], updates[ark]['date']) == (loc, date)
        assert prev != loc and 'Salle ' not in loc
        assert ark not in checked
        checked.add(ark)

    def plate(ark, width, height, sha, link, credit):
        image = covers[ark]
        assert image[:2] == [int(width), int(height)]
        url, byline, *_ = archive[ark]['images'][image[2] if len(image) > 2 else 0]
        assert link.endswith(url) and credit.strip() == byline.strip(), (ark, link, url, credit, byline)
        check('objects', ark, sha)
        assert ark not in objects
        objects.add(ark)

    for n in range(651, 656):
        for ark, _, _, _, old, new, date, *_ in rows(f'{n}-audit'):
            match(ark, n, old, new, date)
        for ark, _, zh, en, text, english in rows(f'{n}-readings'):
            assert readings[ark] == {'title': [zh, en], 'description': [text, english]}
            ids.add(ark)
        for page, credit, source, url, w, h, sha in rows(f'{n}-photos'):
            file = 'campana' + page
            pic = next(photo for photo in photos[str(n)] if photo['file'] == file)
            assert pic['credit'] == credit and pic['source'] == source
            check('rooms', file, sha)
            files.add(file)
            marks = {ark: (x, y) for ark, x, y in pic['marks']}
            for ark, number, photo, x, y, u, v, _ in rows(f'{n}-sightings'):
                if page != photo:
                    continue
                px, py = marks.pop(ark)
                assert int(x) < px * int(w) / 100 < int(u)
                assert int(y) < py * int(h) / 100 < int(v)
                entry = next(r for r in rows(f'{n}-seen') if r[2] == ark)
                assert number == entry[3]
                plate(ark, *entry[4:])
            assert not marks
    assert (len(checked), len(ids), len(files), len(objects)) == (1013, 128, 6, 29)
    for n in (656, 657, 658, 659):
        for ark, _, _, _, old, new, date, *_ in rows(f'{n}-audit'):
            match(ark, n, old, new, date)
    for n, ark, inv, title, old, new, date, width, height, url, credit, sha, source, fetched in rows('campana-plates'):
        art = plates[n]
        assert ark in [art['ceiling'], art.get('roundel'), *art['objects']]
        if ark in checked:
            assert updates[ark]['location'] == new and updates[ark]['date'] == date
        else:
            match(ark, n, old, new, date)
        assert source.endswith(ark)
        assert all(len(s) > 18 for s in readings[ark]['description'])
        ids.add(ark)
        plate(ark, width, height, sha, url, credit)
    assert len(checked) == 2796 and ids == readings.keys() and len(objects) == 54
    print('Verified 6 room photographs, 29 pins, 54 object images, 153 readings and 2796 updated notices')


if __name__ == '__main__':
    verify()

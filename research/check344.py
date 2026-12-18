"""Match every proposed room 344 label and plate to the June collection.

This check reads only the project. With --photos DIRECTORY, also match
the downloaded JPEG bytes to the catalogue of fingerprints.
"""
from collections import defaultdict
from pathlib import Path
import argparse
import csv
import gzip
import hashlib
import json
from component_path import component_path

root = Path(__file__).parent
parser = argparse.ArgumentParser()
parser.add_argument('--photos', type=Path, help='source JPEGs named ARK-0.jpg, ARK-1.jpg, ...')
photos = parser.parse_args().photos

def read(suffix):
    with (root / ('344-' + suffix + '.csv')).open(encoding='utf-8-sig') as stream:
        return list(csv.DictReader(stream))

def keyed(rows):
    index = {row['ARK']: row for row in rows}
    assert len(index) == len(rows)
    return index

audit = keyed(read('audit'))
entries = keyed(read('readings'))
positions = keyed(read('sightings'))
assert len(entries) == 48 and entries.keys() == audit.keys()
assert len(positions) == 6 and positions.keys() < entries.keys()
batches = defaultdict(list)
plates = defaultdict(list)
for ark in entries:
    batches[ark[:-3]].append(ark)
for row in read('plates'):
    plates[row['ARK']].append(row)
assert plates.keys() == entries.keys()
count = 0
for prefix, members in batches.items():
    with gzip.open(root.parent / 'public/catalog' / (prefix + '.json.gz')) as stream:
        catalogue = json.load(stream)
    for ark in members:
        source, entry = catalogue[ark], entries[ark]
        inv = source['objectNumber'][0]['value']
        assert inv == entry['馆藏号'] == audit[ark]['馆藏号'].split(' | ')[0]
        assert entry['馆方档案'].endswith('/' + ark)
        for field in ['中文名', '英文名', '中文介绍', '英文介绍']:
            assert entry[field].strip()
        if ark in positions:
            assert positions[ark]['馆藏号'] == inv and audit[ark]['复核分类'] == '同厅'
        assert len(plates[ark]) == len(source['image']) == int(audit[ark]['复核馆图数'])
        for i, (p, ref) in enumerate(zip(plates[ark], source['image'])):
            assert int(p['图序']) == i+1 and p['馆藏号'] == inv
            assert p['馆方图像'] == ref['urlImage'] and p['署名'] == ref['copyright'], ark
            assert int(p['宽像素']) > 0 and int(p['高像素']) > 0
            assert len(bytes.fromhex(p['SHA-256'])) == 32
            if photos:
                data = (photos / f'{ark}-{i}.jpg').read_bytes()
                assert hashlib.sha256(data).hexdigest() == p['SHA-256']
            count += 1
assert count == 438
print('Room 344 survey matched 48 bilingual readings, 438 plates and 6 sightings.')
if photos:
    print('All 438 JPEG fingerprints matched.')

# Independently compare the published media and visitor texts with the survey.
def app_json(name):
    return json.loads((component_path(('athena' + name + '.json'))).read_bytes())

models = keyed(read('model'))
sculptures = {work['ark']: work for work in app_json('Art')}
unplaced = app_json('Archive')
views = app_json('Views')
assert positions.keys() == models.keys() == sculptures.keys()
assert set(unplaced) == entries.keys() - sculptures.keys()
assert {w['id'] for w in sculptures.values()} == set(range(1727, 1733))
media = root.parent / 'public'
assert (media / 'rooms/athena344.jpg').read_bytes() == (root / 'MO161384.jpg').read_bytes()
for ark, entry in entries.items():
    work = sculptures.get(ark) or unplaced[ark]
    assert work['title'] == [entry['中文名'], entry['英文名']]
    assert work['description'] == [entry['中文介绍'], entry['英文介绍']]
    cover = media / 'objects' / (ark + '.jpg')
    if ark in sculptures:
        model, sight = models[ark], positions[ark]
        cover = media / 'art' / (str(work['id']) + '.jpg')
        assert model['馆藏号'] == work['inv'] and model['作品'] == work['title'][0]
        assert model['照片'] == sight['实景']
        for field in ['横像素', '纵像素']:
            assert model[field] == sight[field]
        assert abs(float(sight['实物高厘米']) - 100 * work['height']) < .001
        for field, column in [('width','实物宽或直径米'), ('height','实物高米'), ('depth','建模深米')]:
            assert abs(work[field] - float(model[column])) <= .00051
        assert abs(float(model['模型图X']) - 799.9 - float(model['东向米'])/.65) < .0001
        assert abs(float(model['模型图Y']) - 361.1 - float(model['南向米'])/.65) < .0001
    extra = views.get(ark, [])
    assert len(extra) + 1 == len(plates[ark])
    for i, plate in enumerate(plates[ark]):
        file = cover
        if i:
            view = extra[i-1]
            assert view['source'] == plate['馆方图像'] and view['credit'] == plate['署名']
            file = media / 'views' / (view['file'] + '.jpg')
        assert hashlib.sha256(file.read_bytes()).hexdigest() == plate['SHA-256'], (file, ark, i)
print('Published files match all 438 JPEGs, all titles and readings, and six survey points.')

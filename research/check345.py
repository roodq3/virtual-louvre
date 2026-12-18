"""Match every proposed room 345 label and plate to the June collection.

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
    with (root / ('345-' + suffix + '.csv')).open(encoding='utf-8-sig') as stream:
        return list(csv.DictReader(stream))

def keyed(rows):
    index = {row['ARK']: row for row in rows}
    assert len(index) == len(rows)
    return index

audit = keyed(read('audit'))
entries = keyed(read('readings'))
positions = keyed(read('sightings'))
assert len(entries) == 20 and entries.keys() == audit.keys()
assert len(positions) == 5 and positions.keys() < entries.keys()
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
assert count == 99
print('Room 345 survey matched 20 bilingual readings, 99 plates and 5 sightings.')
if photos:
    print('All 99 JPEG fingerprints matched.')


# LL 299 already had a separately licensed, larger image before this survey.
# Its complete Louvre sequence follows that cover. All other works use the
# first museum plate as the cover and therefore have one fewer extra image.
project = root.parent
def payload(n):
    return json.loads((component_path(('melos' + n + '.json'))).read_bytes())

models = keyed(read('model'))
installed = keyed(list(csv.DictReader((project / 'reports/Louvre-345.csv').open(encoding='utf-8-sig'))))
extras = payload('Views')
profiles = payload('Profiles')
primary = {item['ark']: item for item in payload('Art')}
venus = 'cl010277627'
primary[venus] = next(w for w in json.loads((project / 'src/catalog/highlights.json').read_bytes()) if w['id']==114)
assert models.keys() == primary.keys() == positions.keys()
assert installed.keys() == entries.keys()
assert payload('Archive').keys() == entries.keys() - primary.keys()
assert profiles.keys() == {'114','1733','1734','1735','1736'}
images = project / 'public'
assert (images / 'rooms/melos345.jpg').read_bytes() == (root / 'AD100424.jpg').read_bytes()
assert sum(int(r['离线图片数']) for r in installed.values()) == 100
for a, entry in entries.items():
    register = installed[a]
    assert register['中文名称'] == entry['中文名'] and register['英文名称'] == entry['英文名']
    for language in ['中文','英文']:
        assert register[language+'导读或题材背景'].endswith(entry[language+'介绍'])
    rows = plates[a]
    cover = 'objects/' + a
    if a in primary:
        art, model, sight = primary[a], models[a], positions[a]
        uid = art['id']
        cover = 'art/' + str(uid)
        assert register['展位参数'] == '?art=' + str(uid)
        assert model['馆藏号'] == art['inv'] == sight['馆藏号']
        assert model['照片'] == sight['实景'] and model['横像素'] == sight['横像素']
        assert abs(float(model['纵像素'])-(float(sight['顶像素'])+float(sight['底像素']))/2)<=.51
        assert abs(float(model['实物高米'])-float(sight['馆方高度厘米'])/100)<.0001
        assert abs(float(model['模型图X'])-730.4-float(model['东向米'])/.65)<.0001
        assert abs(float(model['模型图Y'])-361.1-float(model['南向米'])/.65)<.0001
        profile = profiles[str(uid)]
        assert len(profile['profiles']) == 300
        for ix,*uv in profile['plates']:
            assert 0 <= ix-(a==venus) < len(rows)
            assert all(0<=v<=1 for v in uv)
    assert (images / (cover+'.jpg')).is_file()
    sources = register['本地图像来源'].split(' | ')
    credits = register['图片署名'].split(' | ')
    if a==venus:
        assert sources.pop(0)==primary[a]['source']
        credits.pop(0)
    assert len(sources)==len(credits)==len(rows)
    for i,(plate,url,credit) in enumerate(zip(rows,sources,credits)):
        ix = i+int(a==venus)
        file = images / (cover+'.jpg')
        if ix:
            view = extras[a][ix-1]
            file = images / 'views' / (view['file']+'.jpg')
            assert view['source']==url and view['credit']==credit
        assert url == plate['馆方图像'] and credit==plate['署名']
        assert hashlib.sha256(file.read_bytes()).hexdigest()==plate['SHA-256']
print('All installed plates, sculpture sections, model positions and visitor readings agree with the survey.')

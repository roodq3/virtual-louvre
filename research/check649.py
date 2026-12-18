"""Verify Clarac records, photo attribution, local bytes and both readings."""
import csv
from hashlib import sha256
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent


def read(path):
    return json.loads(path.read_bytes())


def table(name):
    with (HERE / f'649-{name}.csv').open(encoding='utf-8-sig', newline='') as file:
        return list(csv.DictReader(file))


def check():
    works = {w['ark']: w for w in read(ROOT / 'src/rooms/clarac/claracArt.json')}
    views = read(ROOT / 'src/rooms/clarac/claracViews.json')
    readings = read(HERE / '649-readings.json')
    records = table('audit')
    assert {row['ARK'] for row in records} == works.keys() == readings.keys()
    assert len(works) == 3 and {w['id'] for w in works.values()} == {2014, 2015, 2016}
    sources = {}
    for row in table('images'):
        assert row['复核图序'] == row['旧图序']
        key = row['ARK'], row['复核图序']
        assert key not in sources and row['复核署名']
        sources[key] = row['图片网址'], row['复核署名']
    assert len(sources) == 13
    assert {(r['ARK'], r['馆方图序']) for r in table('panels')} == sources.keys()
    local = {}
    for row in records:
        ark = row['ARK']
        w = works[ark]
        assert w['inv'] == row['馆藏号'] and w['n'] == '649'
        assert row['复核位置'] == row['2025年6月位置']
        for key in ('title', 'description'):
            assert readings[ark][key] == w[key] and len(w[key]) == 2 and all(w[key])
        images = [w, *views.get(ark, [])]
        assert len(images) == int(row['复核图数'])
        for i, im in enumerate(images):
            file = 'views/' + im['file'] if i else 'art/' + str(w['id'])
            local[ark, str(i+1)] = file + '.jpg', im
        assert (ROOT / f"public/art/{w['id']}s.jpg").read_bytes()
    large = 0
    for row in table('plates'):
        key = row['ARK'], row['馆方图序']
        path, im = local.pop(key)
        assert path == row['离线路径'] and works[key[0]]['inv'] == row['馆藏号']
        assert im['pixels'] == [int(row['宽像素']), int(row['高像素'])]
        assert sources.pop(key) == (row['来源'], row['署名']) == (im['source'], im['credit'])
        assert sha256((ROOT/'public'/path).read_bytes()).hexdigest() == row['SHA-256']
        large += max(im['pixels']) >= 1500
    assert not sources and not local and large == 10
    for scene, digest in ROOM_VIEWS.items():
        assert sha256((ROOT/'public/rooms'/f'{scene}.jpg').read_bytes()).hexdigest() == digest
    print('649. All three works, 13 plates, 3 reference photos and bilingual readings verified.')


ROOM_VIEWS = {
    'clarac649': '5891449e1c7c5dbf20550b2d982368b936cb08d337bc9495289889c7a18c0ed8',
    'cities649': '2950123aace6a8ec9fcffa45e448fb7f55b3bd5d60b85a9f11f65a8dbd44902e',
    'homer649': 'd21775bf4c80684e9ad9a063abf75cc8ffc1caf95bef6f5ad031e4121e1a0cbc',
}


if __name__ == '__main__':
    check()

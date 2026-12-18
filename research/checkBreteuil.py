"""Check accession, view number, image credit, bytes and local dimensions.
Run after restoring the media for the same edition. Does not use the network.
"""
import csv
import json
from collections import Counter
from hashlib import sha256
from pathlib import Path
from PIL import Image
from component_path import component_path

here = Path(__file__).resolve().parent
root = here.parent


def table(name):
    with (here / ('618-' + name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def data(name):
    return json.loads((component_path(('breteuil' + name + '.json'))).read_text())


audit = {r['ARK']: r['馆藏号'] for r in table('audit')}
images = {(r['ARK'], int(r['复核图序'])): r for r in table('images') if r['复核图序']}
history = audit.copy()
works = {w['ark']: w for w in data('Art')}
notes, views = data('Notes'), data('Views')
extra, = table('additions')
ark = extra['ARK']
assert ark not in history and ark in works
audit[ark] = extra['馆藏号']
assert extra['图数']=='0'
assert 'ensemble' in works[ark]['credit']
images[ark, 0] = {'图片网址': works[ark]['source'], '复核署名': works[ark]['credit']}
assert not (works.keys() & notes.keys())
assert (works.keys() | notes.keys()) == audit.keys()
assert len(works) == 5 and len(audit) == 10 and len(images) == 25
expected = {}
for ark, entry in works.items():
    assert audit[ark] == entry['inv']
    expected[f"art/{entry['id']}.jpg"] = (ark, entry)
for ark in notes:
    expected['objects/' + ark + '.jpg'] = (ark, None)
for ark, more in views.items():
    for entry in more:
        expected['views/' + entry['file'] + '.jpg'] = (ark, entry)
assert len(expected) == 25
seen = set()
lengths = Counter()
for row in table('plates'):
    ark = row['ARK']
    key = ark, int(row['馆方图序'])
    source = images[key]
    assert key not in seen
    seen.add(key)
    assert audit[ark] == row['馆藏号']
    assert row['来源'].replace('/small/', '/original/').replace('/large/', '/original/') == source['图片网址'].replace('/large/', '/original/'), key
    assert row['署名'] == source['复核署名'], key
    name = row['离线路径']
    owner, meta = expected.pop(name)
    assert owner == ark
    size = [int(row[k]) for k in ('宽像素', '高像素')]
    if meta:
        assert (meta['source'], meta['credit'], meta['pixels']) == (row['来源'], row['署名'], size)
    path = root / 'public' / name
    assert sha256(path.read_bytes()).hexdigest() == row['SHA-256']
    with Image.open(path) as im:
        assert im.format == ('MPO' if key[1] == 0 else 'JPEG')
        assert list(im.size[::-1] if im.getexif().get(274) == 6 else im.size) == size
        im.verify()
    lengths[max(size)] += 1
assert not expected and {a for a, n in seen} == audit.keys()
print(len(seen), 'verified plates for', len(audit), 'accessions, long edges', dict(lengths))


photos = [r for r in table('sources') if r['照片'] in {'291805','77243334','71634267','101555464'}]
photos += table('crossing')
assert len(photos) == 5
for scene in photos:
    key = scene['照片']
    path = root / 'public/rooms' / ((key if key == '291805' else 's618_' + key) + '.jpg')
    assert sha256(path.read_bytes()).hexdigest() == scene['SHA-256'], key
    with Image.open(path) as im:
        assert im.size == (int(scene['宽']), int(scene['高']))
        im.verify()
print('Verified 5 in situ views')


# The room inventory, plate register and search results have independent
# data sources. Verify the join by ARK, including 24 museum photographs and one group view.
def exported(name):
    with (root / ('reports/Louvre-' + name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def check_registers():
    rows = exported('618')
    assert len(rows) == len(history) and {r['ARK'] for r in rows} == history.keys()
    locations = {r['档案'].split('/')[-1]: r['收录方式'] for r in exported('art')
                 if r['关联厅'] == '618'}
    assert locations.keys() == works.keys()
    assert set(locations.values()) == {'中央穹顶','东门南侧','东门北侧','西门南侧','西门北侧'}
    source = {r['ARK']: r for r in table('audit')}
    plates = table('plates')
    for row in rows:
        ark = row['ARK']
        meta = works.get(ark) or notes[ark]
        assert [row['中文名称'], row['英文名称']] == meta['title'], ark
        assert [row['中文导读或题材背景'], row['英文导读或题材背景']] == meta['description'], ark
        assert row['馆方较新记录'] == source[ark]['复核位置'], ark
        assert row['馆方修订日期'] == source[ark]['修订日'], ark
        assert row['档案参数'] == '?ark=' + ark
        assert all(row.values()), ark
        if ark in locations:
            assert row['定位范围'] == locations[ark], ark
        station = '?room=618'
        assert row['展位参数'] == ('?art=' + str(works[ark]['id']) if ark in works else station), ark
        refs = [r for r in plates if r['ARK'] == ark]
        assert int(row['离线图片数']) == len(refs)
        for out, key in [('本地图像来源', '来源'), ('图片署名', '署名')]:
            value = ' | '.join(r[key] for r in refs) or '无馆图'
            assert ' '.join(row[out].split()) == ' '.join(value.split()), ark
    later = works[extra['ARK']]
    model = next(r for r in exported('art') if r['编号'] == str(later['id']))
    assert model['关联厅'] == '618' and model['档案'].endswith('/' + extra['ARK'])
    assert model['馆方位置原文'] == extra['复核位置']
    assert model['馆方记录修订日期'] == extra['修订日']
    assert model['图像'] == later['source']
    assert [model['中文导读'], model['英文导读']] == later['description']
    pending = [r['ARK'] for r in exported('pending') if r['模型编号'] == '1_85']
    assert len(pending) == len(notes) and set(pending) == notes.keys()
    coverage = next(r for r in exported('coverage') if r['模型编号'] == '1_85')
    assert [int(coverage[k]) for k in ['快照档案数', '至少一幅本地图', '无图链接且无本地图',
                                        '同厅已定位到单件', '同厅待核对单件']] == [9, 9, 0, 4, 5]
    print('618 bilingual register, image paths, credits and placement status verified')


if __name__ == '__main__':
    import sys
    if '--registers' in sys.argv:
        check_registers()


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
    with (here / ('604-' + name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def data(name):
    return json.loads((component_path(('cressent' + name + '.json'))).read_text())


audit = {r['ARK']: r['馆藏号'] for r in table('audit')}
images = {(r['ARK'], int(r['复核图序'])): r for r in table('images') if r['复核图序']}
works = {w['ark']: w for w in data('Art')}
notes, views = data('Notes'), data('Views')
assert not (works.keys() & notes.keys())
assert (works.keys() | notes.keys()) == audit.keys()
assert len(works) == 16 and len(audit) == 27 and len(images) == 129
expected = {}
for ark, entry in works.items():
    assert audit[ark] == entry['inv']
    expected[f"art/{entry['id']}.jpg"] = (ark, entry)
# The later notice no longer includes the 2025 photograph of the tabletop.
legacy = next(r for r in table('images') if r['ARK'] == 'cl010113573' and r['旧图序'] == '1')
assert not legacy['复核图序']
images[legacy['ARK'], 1] = dict(legacy, 复核署名=legacy['原署名'])
for ark in notes:
    expected['objects/' + ark + '.jpg'] = (ark, None)
for ark, more in views.items():
    for entry in more:
        expected['views/' + entry['file'] + '.jpg'] = (ark, entry)
assert len(expected) == 33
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
        assert im.format == 'JPEG' and list(im.size) == size
        im.verify()
    lengths[max(size)] += 1
assert not expected and all((ark, 1) in seen for ark in audit.keys())
print(len(seen), 'verified plates for', len(audit), 'accessions, long edges', dict(lengths))


# The room inventory, plate register and search results have independent
# data sources. Verify the join by ARK, including the 2025 tabletop photograph.
def exported(name):
    with (root / ('reports/Louvre-' + name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def check_registers():
    rows = exported('604')
    assert len(rows) == len(audit) and {r['ARK'] for r in rows} == audit.keys()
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
        assert row['展位参数'] == ('?art=' + str(works[ark]['id']) if ark in works else '?room=604')
        refs = [r for r in plates if r['ARK'] == ark]
        assert int(row['离线图片数']) == len(refs)
        for out, key in [('本地图像来源', '来源'), ('图片署名', '署名')]:
            value = ' | '.join(r[key] for r in refs) or '无馆图'
            if key == '署名':
                # Search registers collapse consecutive spaces.
                # Plate ledger vs. the Louvre source above remains byte-for-byte exact.
                value = ' '.join(value.split())
            assert row[out] == value, (ark, out, row[out])
    pending = [r['ARK'] for r in exported('pending') if r['模型编号'] == '1_69']
    assert len(pending) == len(notes) and set(pending) == notes.keys()
    coverage = next(r for r in exported('coverage') if r['模型编号'] == '1_69')
    assert [int(coverage[k]) for k in ['快照档案数', '至少一幅本地图', '无图链接且无本地图',
                                        '同厅已定位到单件', '同厅待核对单件']] == [27, 27, 0, 16, 11]
    print('604 bilingual register, image paths, credits and placement status verified')


if __name__ == '__main__':
    import sys
    if '--registers' in sys.argv:
        check_registers()


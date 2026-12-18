"""Join the complete inventory to the generated registers by permanent ARK.
Counts records with at least one local image, independent of image count or resolution.
Run after npm run registers. Output stays outside the visitor site.
"""
import csv
from collections import Counter, defaultdict
from io import TextIOWrapper
import json
from pathlib import Path
from zipfile import ZipFile


def read_register(name):
    with open(f'reports/Louvre-{name}.csv', encoding='utf-8-sig', newline='') as handle:
        yield from csv.DictReader(handle)


def coverage():
    stats = json.loads(Path('src/catalog/holdings.json').read_bytes())
    rooms = {r['模型编号']: r for r in read_register('rooms')}
    gallery = {r['ARK']: r['模型图区'].removeprefix("'") or '待核对图区' for r in read_register('archive')}
    shelves = {r['ARK']: r for r in read_register('cases')}
    singles = {r['档案'].split('/')[-1]: r['编号'] for r in read_register('art')}
    named = set(json.loads(Path('src/catalog/roomImages.json').read_bytes()))
    cabinet = set(json.loads(Path('src/catalog/caseImages.json').read_bytes()))
    assert cabinet == set(shelves)
    assert not cabinet.intersection(singles)
    # The 620 tea service keeps the original catalogue URLs and uses the
    # very same plates at the interactive exhibits. Count each ARK once.
    tea = json.loads(Path('src/rooms/tea/teaArt.json').read_bytes())
    assert named.intersection(singles) == {w['ark'] for w in tea}
    for item in tea:
        key = item['ark']
        assert singles[key] == str(item['id'])
        assert (Path('public/objects', key+'.jpg').read_bytes() ==
                Path('public/art', singles[key]+'.jpg').read_bytes()), key
    assert not named.intersection(cabinet)
    for key in named | cabinet:
        if not Path('public/objects', key+'.jpg').is_file():
            raise FileNotFoundError(key)
    for key, number in singles.items():
        if not Path('public/art', number+'.jpg').is_file():
            raise FileNotFoundError(key)
    available = named | cabinet | set(singles)
    grouped = defaultdict(Counter)
    total, seen = Counter(), set()
    with ZipFile('Louvre-inventory.zip') as bundle, bundle.open('reports/Louvre-inventory.csv') as raw:
        for row in csv.DictReader(TextIOWrapper(raw, encoding='utf-8-sig', newline='')):
            key, group = row['ARK'], row['位置类别']
            if key in seen:
                raise ValueError('Repeated ARK '+key)
            seen.add(key)
            if group == '有展厅字段':
                group = gallery[key]
            count = int(row['图片记录数'])
            flags = dict(records=1, photos=count, linked=int(bool(row['首图链接'])),
                         local=int(key in available), online=int(key not in available and bool(row['首图链接'])),
                         missing=int(key not in available and not row['首图链接']))
            total.update(flags)
            grouped[group].update(flags)
    assert total['photos'] == stats['photos'] and total['records'] == stats['total']
    assert total['linked'] == stats['linked'] and total['local'] == len(available & seen)
    assert set(grouped) - set(rooms) == {'未展出', '其他位置', '待核对图区'}
    assert grouped['未展出']['records'] == stats['off'] and grouped['其他位置']['records'] == stats['other']
    with open('reports/Louvre-coverage.csv', 'w', encoding='utf-8-sig', newline='') as handle:
        writer = csv.writer(handle, quoting=csv.QUOTE_ALL)
        writer.writerow(['位置分类','馆翼','楼层','厅号','名称','模型编号','快照档案数','馆图记录数',
                         '含图片链接的档案','至少一幅本地图','仅有联网图链接','无图链接且无本地图',
                         '同厅已定位到单件','同厅待核对单件','目录参数'])
        matched = sum(int(r['同厅已定位的快照记录']) for r in rooms.values())
        pending = sum(int(r['待核对快照记录']) for r in rooms.values()) + grouped['待核对图区']['records']
        assert matched + pending == stats['gallery']
        for key in ['全馆合计', *rooms, '待核对图区', '未展出', '其他位置']:
            r = rooms.get(key, {})
            c = total if key=='全馆合计' else grouped[key]
            assert c['records'] == c['local'] + c['online'] + c['missing']
            if r:
                assert int(r['2025年6月快照档案数']) == c['records']
            if key=='全馆合计':
                r={'同厅已定位的快照记录':matched, '待核对快照记录':pending}
            if key=='待核对图区':
                r={'同厅已定位的快照记录':0,'待核对快照记录':c['records']}
            writer.writerow(['展厅' if key in rooms else key] + [
                r.get(label, '') for label in ['馆翼','楼层','厅号','分类或地标','模型编号']
            ] + [c[name] for name in ['records','photos','linked','local','online','missing']] +
                [r.get('同厅已定位的快照记录',''),r.get('待核对快照记录',''),
                 '?archive=all' if key=='全馆合计' else r.get('厅内档案链接参数','')])
    print(total)
    print('Local selections outside the snapshot', len(available - seen))


if __name__=='__main__':
    coverage()

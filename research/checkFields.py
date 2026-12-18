"""Compare the 333 and 335 source ledgers to June 2025 archive shards."""
import csv
import gzip
import json
from collections import Counter
from pathlib import Path
from component_path import component_path

root = Path(__file__).resolve().parent


def read(name):
    with (root / name).open(newline='', encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))


def study(number, key, count, old, new, union):
    with gzip.open(root.parent / 'public/archive.json.gz') as f:
        data = json.load(f)
    entries = {r['ark'] for r in data['rows'] if data['places'][r['ref']]['key'] == key}
    del data
    rows = read(f'{number}-audit.csv')
    assert len(rows) == count and entries == {r['ARK'] for r in rows}
    links = read(f'{number}-image-index.csv')
    assert len(links) == len({(r['ARK'], r['图像链接']) for r in links}) == union
    assert sum(bool(r['旧图序']) for r in links) == old
    assert sum(bool(r['馆方图序']) for r in links) == new
    assert all(r['ARK'] in entries for r in links)
    changes = {}
    shard = None
    for r in sorted(rows, key=lambda r: r['ARK']):
        a = r['ARK']
        if a[:-3] != shard:
            shard = a[:-3]
            with gzip.open(root.parent / 'public/catalog' / (shard + '.json.gz')) as f:
                original = json.load(f)
        record = original[a]
        assert r['2025年6月位置'] == ' '.join(record['currentLocation'].split())
        if r['2025年6月位置'] != r['复核位置']:
            changes[a] = r['复核位置']
        plates = [v for v in links if v['ARK'] == a]
        before = {int(v['旧图序']): (v['图像链接'], v['旧署名']) for v in plates if v['旧图序']}
        after = {int(v['馆方图序']): v for v in plates if v['馆方图序']}
        assert before == {i: (im['urlImage'], im['copyright']) for i, im in enumerate(record['image'], 1)}
        assert sorted(after) == list(range(1, int(r['复核馆图数']) + 1))
        if after:
            assert after[1]['图像链接'] == r['馆方主图']
            assert after[1]['馆方署名'] == r['署名']
    texts = read(f'{number}-readings.csv')
    assert len(texts) == count and entries == {r['ARK'] for r in texts}
    assert all(r['中文介绍'] and r['英文介绍'] and '±' not in str(r) for r in texts)
    for r in texts:
        assert r['馆方档案'].endswith(r['ARK'])
        assert r['中文名'] and r['英文名']
    plates = read(f'{number}-plates.csv')
    assert len(plates) == union
    assert {(v['ARK'],v['图像链接'],v['馆方署名'] or v['旧署名']) for v in links} == {
        (v['ARK'],v['来源'],v['署名']) for v in plates
    }
    if number == 333:
        assert not changes
    else:
        assert set(changes) == {'cl010003250', 'cl010004408'}
        assert changes['cl010003250'] == 'non exposé'
        assert 'Salle 317 ' in changes['cl010004408']
        positions = read('335-observations.csv')
        assert len(positions) == len({r['ARK'] for r in positions}) == 16
        for item in positions:
            a=item['ARK']
            assert a in entries and a not in changes
            assert 0 < int(item['横像素']) < 2200 and 0 < int(item['纵像素']) < 1469
            assert next(r['复核位置'] for r in rows if r['ARK'] == a).endswith(item['展柜'])
    print(number, count, 'ARKs,', len(changes), 'changes,', Counter(r['复核'] for r in links))


def verify_installation(room, module, selected, extra_count, photos):
    from hashlib import sha256
    public = root.parent / 'public'
    art = {r['ark']:r for r in json.loads((component_path(f'{module}Art.json')).read_text())}
    readings = {r['ARK']:r for r in read(f'{room}-readings.csv')}
    extra = json.loads((component_path(f'{module}Archive.json')).read_text())
    views = json.loads((component_path(f'{module}Views.json')).read_text())
    plates = read(f'{room}-plates.csv')
    register = read(f'../reports/Louvre-{room}.csv')
    assert len(art)==selected and len(extra)==extra_count and set(art).isdisjoint(extra)
    assert set(art)|set(extra)==set(readings)=={r['ARK'] for r in register}
    assert len(plates)==sum(int(r['离线图片数']) for r in register)==photos
    for r in register:
        a = r['ARK']
        w = (art if a in art else extra)[a]
        assert w['title']==[readings[a][key]for key in ('中文名','英文名')]
        assert w['description']==[readings[a][key]for key in ('中文介绍','英文介绍')]
        assert w['description']==[r[key]for key in ('中文导读或题材背景','英文导读或题材背景')]
        locations = [public/'art'/f"{w['id']}.jpg" if a in art else public/'objects'/f"{a}.jpg"]
        locations += [public/'views'/(v['file']+'.jpg')for v in views.get(a,[])]
        images = {v['来源']:v for v in plates if v['ARK']==a}
        sources = r['本地图像来源'].split(' | ')
        assert len(images)==len(locations) and set(images)==set(sources)
        for path, source, credit in zip(locations,sources,r['图片署名'].split(' | '),strict=True):
            assert sha256(path.read_bytes()).hexdigest()==images[source]['SHA-256'], path
            assert credit==images[source]['署名'], (path,credit)
    if room == 333:
        assert (public/'rooms/fields333.jpg').read_bytes()==(root/'Salle-333-01.jpg').read_bytes()
        assert (public/'rooms/mastaba.jpg').read_bytes()==(public/'art/1759.jpg').read_bytes()
    else:
        assert (public/'rooms/writing335.jpg').read_bytes()==(root/'CD201329.jpg').read_bytes()
        pins = {r['ARK']: r for r in read('335-observations.csv')}
        anchors = read('335-model.csv')
        assert len(anchors) == len(art)
        assert set(art) == {w['ARK'] for w in anchors}
        for w in anchors:
            pin = pins[w['ARK']]
            assert abs(float(w['取点横向百分比'])*22-int(pin['横像素']))<.01
            assert abs(float(w['取点纵向百分比'])*14.69-int(pin['纵像素']))<.01
            assert w['定位'].startswith(pin['展柜'].split()[-1]+' 号柜')
        assert set(pins)-set(art)=={'cl010009682','cl010008234'}
    print(room, photos, 'credited photographs checked')


if __name__ == '__main__':
    study(333, '0_47', 30, 159, 158, 159)
    study(335, '0_49', 112, 248, 249, 252)
    verify_installation(333, 'fields', 7, 23, 159)
    verify_installation(335, 'scribe', 14, 98, 252)

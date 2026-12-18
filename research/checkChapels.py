"""Verify the new room 325/328 study against both the dated catalogue and optional original files."""
import csv
import gzip
import hashlib
import json
from pathlib import Path
import sys

folder = Path(__file__).resolve().parent
root = folder.parent


def read(name):
    with (folder / ('325-328-' + name + '.csv')).open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def check(cache=None):
    with gzip.open(root / 'public/archive.json.gz') as f:
        data = json.load(f)
    entries = {r['ark']: data['places'][r['ref']]['location'] for r in data['rows']
               if data['places'][r['ref']]['key'] in ('0_40', '0_42')}
    records, texts, images, refs = map(read, ['audit', 'readings', 'image-index', 'references'])
    assert len(records) == len(entries) == len(texts) == 6
    assert set(entries) == {r['ARK'] for r in records} == {r['ARK'] for r in texts}
    assert len(images) == 120 and len(refs) == 8
    for r in records:
        ark = r['ARK']
        with gzip.open(root / 'public/catalog' / (ark[:-3] + '.json.gz')) as f:
            dated = json.load(f)[ark]
        assert entries[ark] == r['2025年6月位置'] == r['复核位置'] == dated['currentLocation']
        assert r['馆藏档案'] == dated['url'] and r['馆方数据'] == r['馆藏档案'] + '.json'
        assert r['馆藏号'] == dated['objectNumber'][0]['value']
        caption = next(t for t in texts if t['ARK'] == ark)
        assert caption['馆藏号'] == r['馆藏号'] and caption['馆方档案'] == r['馆藏档案']
        assert all(caption[k].strip() for k in ('中文名', '英文名', '中文介绍', '英文介绍'))
        views = [v for v in images if v['ARK'] == ark]
        assert len(views) == len(dated['image']) == int(r['复核馆图数'])
        for i, (img, view) in enumerate(zip(dated['image'], views), 1):
            assert view['旧图序'] == view['馆方图序'] == str(i)
            assert img['urlImage'] == view['图像链接']
            assert img['copyright'] == view['馆方署名'] == view['旧署名']
        ref = next(v for v in refs if v['ARK或厅号'] == ark)
        assert ref['来源'] == views[0]['图像链接'] and ref['署名'] == views[0]['馆方署名']
        if cache:
            current = json.loads((cache / (ark + '.json')).read_bytes())
            assert current['currentLocation'] == r['复核位置'] and current['modified '] == r['馆方修订日']
            assert [(i['urlImage'], i['copyright']) for i in current['image']] == [
                (v['图像链接'], v['馆方署名']) for v in views]
    # The curatorial plate number is one-based. Assets need not share that index.
    plates = read('plates')
    assert len({(p['ARK'],p['馆方图序']) for p in plates}) == len(plates) == 12
    for p in plates:
        file = root / 'public' / p['离线路径']
        claim = next(r for r in images if (r['ARK'],r['馆方图序']) == (p['ARK'],p['馆方图序']))
        assert (claim['图像链接'],claim['馆方署名']) == (p['来源'],p['署名'])
        assert hashlib.sha256(file.read_bytes()).hexdigest() == p['SHA-256']
    for key, name in [('325','chapels325'),('328','court328')]:
        file = root / 'public/rooms' / (name+'.jpg')
        ref = next(r for r in refs if r['ARK或厅号'] == key)
        assert hashlib.sha256(file.read_bytes()).hexdigest() == ref['SHA-256']
    if cache:
        from PIL import Image
        for ref in refs:
            key = ref['ARK或厅号']
            file = cache / ((key + '-0' if key in entries else ref['馆藏号或照片编号']) + '.jpg')
            assert hashlib.sha256(file.read_bytes()).hexdigest() == ref['SHA-256']
            with Image.open(file) as im:
                assert im.size == (int(ref['宽像素']), int(ref['高像素']))
                im.verify()
    print('325 and 328 study checked, 6 records, 120 attributed links, 12 local object images and both full installation views')


if __name__ == '__main__':
    check(Path(sys.argv[1]) if len(sys.argv) > 1 else None)


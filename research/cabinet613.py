"""Check primary source joins, bilingual readings and dated observations."""

import argparse
from collections import Counter
import csv
import gzip
from hashlib import sha256
import json
from pathlib import Path
import re

here = Path(__file__).resolve().parent
catalog = here.parent / 'public' / 'catalog'
photo = 'https://commons.wikimedia.org/?curid='
official = 'https://collections.louvre.fr/media/cache/resolve/room_image_style/room_image/_ES_4922-Panorama%20ret.jpg'


def table(name):
    with (here / ('613-' + name + '.csv')).open(encoding='utf-8-sig', newline='') as source:
        return list(csv.DictReader(source))


def keyed(name):
    src = table(name)
    index = {r['ARK']: r for r in src}
    assert len(src) == len(index)
    return index


def check(folder):
    records = keyed('audit')
    readings, observed, prints = map(keyed, ('readings', 'sightings', 'comparison'))
    firsts = {(r['ARK'], r['复核图序']): r for r in table('images') if r['复核图序']}
    assert len(records) == 30 and len(firsts) == 104
    assert len(readings) == 31 and readings.keys() == prints.keys() == observed.keys()
    assert readings.keys() - records.keys() == {'cl010246943'}
    assert Counter(r['比对'] for r in observed.values()) == {
        '特征比对': 14, '组内待核': 10, '候选': 2, '未辨认': 3, '历史陈列': 1, '组合档案': 1,
    }
    assert len({r['中文导读'] for r in readings.values()}) == len(readings)
    assert len({r['英文导读'] for r in readings.values()}) == len(readings)
    for ark, r in readings.items():
        sight, image = observed[ark], prints[ark]
        with gzip.open(catalog / (ark[:-3] + '.json.gz')) as f:
            obj = json.load(f)[ark]
        assert r['馆藏号'] == sight['对象'] == image['馆藏号'] == obj['objectNumber'][0]['value']
        assert re.fullmatch('[0-9a-f]{64}', image['SHA-256'])
        assert r['馆方档案'] == 'https://collections.louvre.fr/ark:/53355/' + ark
        assert len(r['中文导读']) >= 35 and len(r['英文导读']) >= 70
        assert not re.search('偏差|拟合|建模|待核|模型|坐标|推算|coordinate|rendering|projection',
                             r['中文导读'] + r['英文导读'], re.I)
        if ark in records:
            assert r['馆藏号'] == records[ark]['馆藏号']
            item = firsts[ark, '1']
            assert (item['图片网址'], item['复核署名']) == (image['来源'], image['署名'])
        else:
            t, = table('timeline')
            assert t['ARK'] == ark and t['快照位置'] == obj['currentLocation']
            assert t['快照修订'] == obj['modified '] and t['复核位置'] == 'non exposé'
            assert image['来源'] == obj['image'][0]['urlImage']
            if folder:
                with gzip.open(folder / (ark + '.json.gz')) as f:
                    newer = json.load(f)
                assert (newer['currentLocation'], newer['modified ']) == (t['复核位置'], t['复核修订'])
                assert newer['image'][0]['copyright'] == image['署名']
                assert [x['value'].replace(',', '.') for x in newer['dimension'][:2]] == [t['高厘米'], t['长厘米']]
        for field, url, width, height, key in [
            ('图一像素', photo + '78729467', 960, 1280, '现场图一'),
            ('图二像素', photo + '78729508', 960, 720, '现场图二'),
            ('图三像素', official, 950, 500, '馆方照片'),
        ]:
            if sight[field]:
                x, y = map(int, sight[field].split(','))
                assert 0 <= x < width and 0 <= y < height and sight[key] == url
            else:
                assert not sight[key]
        if sight['比对'] in ('特征比对', '历史陈列'):
            assert any(sight[k] for k in ('图一像素', '图二像素', '图三像素'))
        if sight['比对'] in ('未辨认', '组合档案'):
            assert not any(sight[k] for k in ('图一像素', '图二像素', '图三像素'))
    if folder:
        for key, digest in {
            78729467: '8f8eab1da971f4efeb6eb72b99adbf614829fdf957fa9983105fbf446d34c041',
            78729508: '47578f700e17aacb0a889dca6971c20816a7b39288bedf6c18fa4878b5c8c6f4',
            130218388: '3b7f019c68890c4cab1a83f08e355eabaec9ce16cd41f86066f8a0327740aeee',
            37213320: '49480aec759d4226cc0a678aec7756bb2fa6354d58a58c741b48c9a3efb694d5',
            37213321: '52c65fd9dc900cbe1ea357d119cd852faa6e5e5ff88fcbd832a481cc87b2b55b',
        }.items():
            assert sha256((folder / f'{key}.jpg').read_bytes()).hexdigest() == digest
    print('613. Checked 30 room accessions, 104 image numbers, one historical tapestry and 31 readings.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--sources', type=Path)
    check(parser.parse_args().sources)

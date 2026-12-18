"""Validate the reference set for 618 without modifying the 2025 archive.

--photos expects the Wikimedia derivatives named by page id, the JPEGs
named by ARK if kept locally, and the latest OA5242.json without a photo.
"""
import argparse
import csv
from hashlib import sha256
import json
from pathlib import Path

from PIL import Image

here = Path(__file__).resolve().parent


def read(name):
    with (here / f'618-{name}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def jpeg(path, row, column):
    assert sha256(path.read_bytes()).hexdigest() == row[column], path.name
    with Image.open(path) as image:
        assert image.format == 'JPEG' and image.size == (int(row['宽']), int(row['高']))
        image.verify()


def check(folder):
    history = {r['ARK']: r for r in read('audit')}
    extra, = read('additions')
    assert len(history) == 9 and extra['ARK'] not in history
    assert sum(int(r['旧图数']) for r in history.values()) == 24
    assert sum(int(r['共同图数']) for r in history.values()) == 24
    assert [r['馆藏号'] for r in history.values() if 'Salle 618' not in r['复核位置']] == ['MR 2818']
    group = {a for a, r in history.items() if r['馆藏号'] in ('OA 5243', 'OA 5244', 'OA 5245')}
    assert len(group) == 3 and group == set(extra['同组档案'].split(' | '))
    assert extra['图数'] == '0' and extra['馆藏号'] == 'OA 5242'
    assert 'Salle 618' in extra['复核位置']
    if folder:
        notice = (folder / 'OA5242.json').read_bytes()
        assert sha256(notice).hexdigest() == extra['档案摘要']
        data = json.loads(notice)
        assert data['arkId'] == extra['ARK'] and data['currentLocation'] == extra['复核位置']
        assert data['modified '] == extra['修订日'] and data['image'] == []
        assert {w['objectUrl'].split('/')[-1] for w in data['relatedWork']} == group
        assert [r['displayDimension'] for r in data['dimension']] == ['144 cm', '57,5 cm', '30,5 cm']
    labels = read('readings')
    owners = {**history, extra['ARK']: extra}
    assert len(labels) == 10 and {r['ARK'] for r in labels} == owners.keys()
    for row in labels:
        assert row['馆藏号'] == owners[row['ARK']]['馆藏号']
        assert row['馆方档案'].endswith('/' + row['ARK'])
        assert all(row[k].strip() for k in ('中文名称', '英文名称', '中文导读', '英文导读'))
    covers = {r['ARK']: r for r in read('images') if r['复核图序'] == '1'}
    rows = read('comparison')
    assert len(rows) == 9 and {r['ARK'] for r in rows} == covers.keys() == history.keys()
    for row in rows:
        ark = row['ARK']
        assert history[ark]['馆藏号'] == row['馆藏号']
        assert covers[ark]['图片网址'] == row['馆图'] and covers[ark]['复核署名'] == row['署名']
        if folder and (folder / f'{ark}.jpg').exists():
            jpeg(folder / f'{ark}.jpg', row, '首图 SHA-256')
    photos = read('sources')
    assert len(photos) == 8 and len({r['SHA-256'] for r in photos}) == 8
    for row in photos:
        key = row['照片']
        if key == '291805':
            assert 'Louvre' in row['署名']
            jpeg(here.parent / 'public/rooms/291805.jpg', row, 'SHA-256')
        elif folder:
            assert row['出处'] == 'https://commons.wikimedia.org/?curid=' + key
            jpeg(folder / (key+'.jpg'), row, 'SHA-256')
    print('Breteuil. Nine historical covers and one separate, unillustrated record.')
    if folder:
        print('Verified the fourth candelabrum notice and all eight views.')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--photos', type=Path)
    check(ap.parse_args().photos)

"""Check gallery 645 location changes by compartment, plus six image sets.

Run with no arguments to verify the published tables. To verify the bytes,
pass the directory containing the museum JPEGs. To update the tables, pass
the directory and --write. Filenames are <ARK>-large-<zero based index>.jpg.
"""
import argparse
from collections import Counter, defaultdict
import csv
import json
from hashlib import sha256
from pathlib import Path

HERE = Path(__file__).resolve().parent
CASES = ['天顶'] + [f'VI{i}' for i in range(1, 6)] + [f'VM{i}' for i in range(1, 13)]\
    + [f'VT{i}' for i in range(1, 8)] + [f'八角柜 {i}' for i in range(1, 9)]
PREFIX = 'Sully, [AGER] Salle 645 - Salle des Colonnes'
SUMMARY = ['2025年6月分区', '原记录', '复核同位置', '未展出', '阿尔勒', '尼姆', '原图数', '复核图数']
STUDY = ['ARK', '原位置', '复核位置', '馆藏号', '馆方图序', '图像来源', '署名', '宽像素', '高像素', 'SHA-256']


def path(name):
    return HERE / f'645-{name}.csv'


def read(name):
    with path(name).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def write(name, header, data):
    with path(name).open('w', encoding='utf-8-sig', newline='') as f:
        out = csv.writer(f)
        out.writerow(header)
        out.writerows(data)


def compartment(row):
    old = row['2025年6月位置']
    assert old.startswith(PREFIX)
    if old == PREFIX:
        return '天顶'
    return old.split(', ')[-1].replace('Compartiment', '八角柜')


def compare(cache=None, update=False):
    if update and not cache:
        raise ValueError('Provide the folder of original plates to update')
    ledger = {r['ARK']: r for r in read('audit')}
    assert len(ledger) == 775
    totals = defaultdict(Counter)
    for ark, r in ledger.items():
        area = compartment(r)
        assert area in CASES
        later = r['复核位置']
        bucket = totals[area]
        bucket['原记录'] += 1
        bucket['原图数'] += int(r['旧图数'])
        bucket['复核图数'] += int(r['复核图数'])
        if later == r['2025年6月位置']:
            bucket['复核同位置'] += 1
        elif later == 'non exposé':
            bucket['未展出'] += 1
        elif later.startswith('Nîmes (France)'):
            bucket['尼姆'] += 1
        elif later.startswith('Arles (France)'):
            bucket['阿尔勒'] += 1
        else:
            raise ValueError((ark, later))
    assert set(totals) == set(CASES)
    grand = sum(totals.values(), Counter())
    assert [grand[k] for k in SUMMARY[1:]] == [775, 548, 219, 4, 4, 1563, 1602]
    assert sum(totals[c]['未展出'] for c in CASES[-8:]) == 209
    summary = [[c] + [str(totals[c][k]) for k in SUMMARY[1:]] for c in CASES]
    if update:
        write('cases', SUMMARY, summary)
    assert [list(row.values()) for row in read('cases')] == summary

    original = [] if update else read('study')
    photos = []
    for r in read('images'):
        ark = r['ARK']
        record = ledger[ark]
        group = compartment(record)
        if group not in CASES[:6]:
            continue
        seq = int(r['复核图序'])
        fixed = [ark, group, record['复核位置'], record['馆藏号'], str(seq), r['图片网址'], r['复核署名']]
        if cache:
            from PIL import Image
            f = cache / f'{ark}-large-{seq-1}.jpg'
            with Image.open(f) as im:
                assert im.format == 'JPEG'
                w, h = im.size
                im.verify()
            more = [str(w), str(h), sha256(f.read_bytes()).hexdigest()]
        else:
            more = [original[len(photos)][key] for key in STUDY[-3:]]
        assert int(more[0]) > 0 and int(more[1]) > 0 and len(more[2]) == 64
        photos.append(fixed + more)
    assert len(photos) == 34
    readings = json.loads((HERE/'645-readings.json').read_text(encoding='utf-8'))
    assert len(readings) == 6 and readings.keys() == {v[0] for v in photos}
    for work in readings.values():
        for k in ('title', 'description'):
            assert len(work[k]) == 2 and all(text.strip() for text in work[k])
    if update:
        write('study', STUDY, photos)
    assert [list(row.values()) for row in read('study')] == photos
    print('645. Checked 33 positions or compartments, 775 historical entries and 34 study photos.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache', nargs='?', type=Path)
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    compare(args.cache, args.write)

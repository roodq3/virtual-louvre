"""Record and verify the 26 south landing plates reviewed with the June archive.
For a new manifest use --write DIR_INPUT, where input names are ARK-large-N.jpg,
with N starting at zero. Without arguments verify the index and attributions.
"""
import argparse
import csv
from hashlib import sha256
from pathlib import Path

here = Path(__file__).resolve().parent
table = here / 'landing-plates.csv'
columns = ['ARK', '馆藏号', '馆方图序', '宽像素', '高像素', 'SHA-256', '来源', '署名']
counts = {'cl010007400': 11, 'cl010095564': 6, 'cl010472801': 9}


def rows(path):
    with path.open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def plates(cache):
    records = {row['ARK']:row for row in rows(here/'327-landing-audit.csv') if row['图区']=='1_106'}
    assert {key:int(row['复核图数']) for key,row in records.items()} == counts
    previous = [] if cache else rows(table)
    items = []
    for source in rows(here/'327-landing-images.csv'):
        ark = source['ARK']
        if ark not in records:
            continue
        seq = source['馆方图序']
        if cache:
            from PIL import Image
            path = cache / f'{ark}-large-{int(seq)-1}.jpg'
            with Image.open(path) as image:
                assert image.format == 'JPEG'
                width, height = map(str, image.size)
                image.verify()
            digest = sha256(path.read_bytes()).hexdigest()
        else:
            row = previous[len(items)]
            width, height, digest = row['宽像素'],row['高像素'],row['SHA-256']
            assert len(bytes.fromhex(digest)) == 32 and min(int(width),int(height)) > 0
        values = [ark,records[ark]['馆藏号'],seq,width,height,digest,source['图像链接'],source['馆方署名']]
        items.append(dict(zip(columns, values)))
    assert len(items) == sum(counts.values())
    assert len({row['SHA-256'] for row in items}) == len(items)
    return items


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('cache', nargs='?', type=Path)
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    if args.write and not args.cache:
        parser.error('--write requires an input folder')
    data = plates(args.cache)
    if args.write:
        with table.open('w', encoding='utf-8-sig', newline='') as out:
            writer = csv.DictWriter(out, fieldnames=columns)
            writer.writeheader()
            writer.writerows(data)
    assert data == rows(table)
    print('1_106', len(data), 'landing image records checked')


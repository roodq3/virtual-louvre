"""Validate local working copies against the 601 image crosswalk.

Reads the working directory only. The CSV records library links and hashes,
not paths in any published version of the viewer.
"""
from argparse import ArgumentParser
from collections import Counter
from hashlib import sha256
from pathlib import Path
import re

from PIL import Image
from cressent604 import table, export


def key(url):
    return re.sub(r'/cache/(?:large|original|small)/', '/cache/', url)


def main(folder, write):
    images = {(row['ARK'], int(row['复核图序'])): row
              for row in table('601-images.csv') if row['复核图序']}
    rows = [['ARK', '馆藏号', '复核图序', '宽像素', '高像素', '核验地址', '署名', 'SHA256']]
    sizes = Counter()
    for i, item in enumerate(table('601-audit.csv')):
        ark = item['ARK']
        for j in range(int(item['复核图数'])):
            plate = images.pop((ark, j+1))
            path = folder / f'{i}-{j}.jpg'
            source = path.with_suffix('.link').read_text().strip()
            assert key(plate['图片网址']) == key(source) and source.startswith('https://collections.louvre.fr/')
            with Image.open(path) as im:
                assert im.format in ('JPEG', 'MPO')
                width, height = im.size
                im.verify()
            digest = sha256(path.read_bytes()).hexdigest()
            sizes[max(width, height)] += 1
            rows.append([ark, item['馆藏号'], j+1, width, height, source, plate['复核署名'], digest])
    assert not images and len(rows) == 73
    export('601-studio.csv', rows, write)
    print(len(rows)-1, 'working images matched by accession and plate. Long edges', dict(sizes))


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('folder', type=Path)
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    main(args.folder, args.write)

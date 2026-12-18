"""Check a research cache for the room 644 installation study.

An optional directory supplies the downloaded museum photographs named
ARK-large-INDEX.jpg (zero-based index). The recorded sources and checksums
are independent of any future choice of display image.
"""
import argparse
import csv
import json
from hashlib import sha256
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / '644-study.csv'
DECOR = {'cl010061562', 'cl010065699'}
HEADER = ['ARK', '馆方图序', '宽像素', '高像素', '字节', 'SHA-256', '图片网址', '署名']


def get_rows():
    with (HERE / '644-images.csv').open(encoding='utf-8-sig', newline='') as f:
        return [r for r in csv.DictReader(f)
                if r['复核图序'] and (r['复核图序'] == '1' or r['ARK'] in DECOR)]


def measure(cache, row):
    from PIL import Image
    path = cache / f"{row['ARK']}-large-{int(row['复核图序'])-1}.jpg"
    with Image.open(path) as im:
        assert im.format == 'JPEG'
        size = im.size
        im.verify()
    return [*map(str, size), str(path.stat().st_size), sha256(path.read_bytes()).hexdigest()]


def check(cache=None, update=False):
    expected = get_rows()
    assert len(expected) == 111 and len({r['ARK'] for r in expected}) == 100
    notes = json.loads((HERE / '644-readings.json').read_bytes())
    assert notes.keys() == {r['ARK'] for r in expected}
    for work in notes.values():
        assert set(work) == {'title', 'description'}
        for pair in work.values():
            assert len(pair) == 2 and all(text.strip() for text in pair)
            assert any('一' <= ch <= '鿿' for ch in pair[0])
            assert any('a' <= ch.lower() <= 'z' for ch in pair[1])
    if update:
        if cache is None:
            raise ValueError('Supply a directory of photographs to update the table')
        rows = [[r['ARK'], r['复核图序'], *measure(cache, r), r['图片网址'], r['复核署名']]
                for r in expected]
        with OUT.open('w', encoding='utf-8-sig', newline='') as f:
            csv.writer(f).writerows([HEADER, *rows])
    with OUT.open(encoding='utf-8-sig', newline='') as f:
        header, *stored = csv.reader(f)
    assert header == HEADER
    for row, ref in zip(stored, expected, strict=True):
        assert row[:2] == [ref['ARK'], ref['复核图序']]
        assert row[-2:] == [ref['图片网址'], ref['复核署名']]
        assert all(int(n) > 0 for n in row[2:5]) and len(bytes.fromhex(row[5])) == 32
        if cache is not None:
            assert measure(cache, ref) == row[2:6]
    large = sum(max(int(r[2]), int(r[3])) >= 1500 for r in stored)
    print(f'644. 100 records, 111 study images, {large} at least 1500 px on the long side.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache', type=Path, nargs='?')
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    check(args.cache, args.write)


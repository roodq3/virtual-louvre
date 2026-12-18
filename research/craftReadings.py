"""Build the archive-only bilingual material for room 334.

Archive-only cases do not declare a 3D position or a local image. Keep the
dated image slots intact and place new photo links after all original slots.
"""
import csv
import gzip
import json
from pathlib import Path
import re
import sys

folder = Path(__file__).resolve().parent
root = folder.parent


def read(key, name):
    file = folder / ('334-' + key + '-' + name + '.csv')
    with file.open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def build():
    entries = {}
    for key, count in (('2346', 57), ('11', 259), ('12', 88), ('room', 1)):
        captions = read(key, 'readings')
        assert len(captions) == count
        for row in captions:
            ark = row['ARK']
            assert ark not in entries and row['馆方档案'].endswith('/' + ark)
            title = [row['中文名'], row['英文名']]
            description = [row['中文介绍'], row['英文介绍']]
            assert all(text.strip() for text in title + description)
            assert not re.search('坐标|估算|建模|复核|误差|取点|待核|占位|placeholder|coordinates',
                                 ' '.join(title + description), re.I)
            entries[ark] = dict(title=title, description=description)
        for row in read(key, 'image-index'):
            if row['复核'] != '新图':
                continue
            assert row['馆方图序'] and not row['旧图序']
            assert row['图像链接'].startswith('https://collections.louvre.fr/media/')
            assert row['馆方署名']
            entry = entries[row['ARK']]
            entry.setdefault('images', []).append(dict(url=row['图像链接'], credit=row['馆方署名']))
    assert len(entries) == 405
    assert sum(len(row.get('images', [])) for row in entries.values()) == 87
    for shard in {key[:-3] for key in entries}:
        with gzip.open(root / 'public' / 'catalog' / (shard + '.json.gz')) as f:
            archive = json.load(f)
        for ark, row in entries.items():
            if ark[:-3] != shard:
                continue
            new = [v['url'] for v in row.get('images', [])]
            historic = [v['urlImage'] for v in archive[ark]['image']]
            assert len(set(new)) == len(new) and set(new).isdisjoint(historic)
    return dict(sorted(entries.items()))


if __name__ == '__main__':
    out = root / 'src/rooms/crafts/craftReadings.json'
    data = json.dumps(build(), ensure_ascii=False, indent=2) + '\n'
    if sys.argv[1:] == ['--write']:
        out.write_text(data, encoding='utf-8')
    assert out.read_text(encoding='utf-8') == data
    print('Room 334 checked, 405 bilingual notes and 87 opt-in image links')

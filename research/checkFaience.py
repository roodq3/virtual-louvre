"""Compare case 11 and 12 research data to the permanent museum snapshot.

Optional arguments are directories containing official first images and
full-resolution cabinet photos, respectively. No network access required.
"""
from collections import Counter
import csv
import gzip
from hashlib import sha256
from itertools import groupby
import json
import re
from pathlib import Path
import sys

folder = Path(__file__).resolve().parent


def read(case, name):
    with (folder / (f'334-{case}-' + name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def index(case, name, key='ARK'):
    rows = read(case, name)
    by_key = {r[key]: r for r in rows}
    assert len(by_key) == len(rows)
    return by_key


def check_case(case, covers=None, references=None):
    # Case 11 is fully covered here, case 12 is a subset of the archived inventory.
    n, historic, positions, links, expected = {
        11: (259, 259, 104, 566, {'19106479', '19106481', '389296', '68405131'}),
        12: (88, 100, 34, 254, {'19106476', '19106477', '19106478'}),
    }[case]
    sources = index(case, 'evidence', '页面编号')
    assert set(sources) == expected
    for key, photo in sources.items():
        assert photo['许可'].startswith('CC BY-SA') and photo['摄影']
        if references:
            assert sha256((references / (key + '.jpg')).read_bytes()).hexdigest() == photo['SHA-256']
    audit = index(case, 'audit')
    first = index(case, 'covers')
    images = read(case, 'image-index')
    marks = index(case, 'observations')
    readings = index(case, 'readings')
    assert set(marks) <= set(readings) == set(audit)
    assert len(readings) == n
    for key in ['中文介绍', '英文介绍']:
        assert len({note[key] for note in readings.values()}) == len(readings)
    assert len({pic['SHA-256'] for pic in first.values()}) == n
    assert len(marks) == positions and len(images) == links
    assert {i['参照图编号'] for i in marks.values()} == set(sources)
    assert len({(p['参照图编号'], p['取点横'], p['取点纵']) for p in marks.values()
                if p['把握'] != '待核'}) == sum(p['把握'] != '待核' for p in marks.values())
    with (folder.parent / 'reports/Louvre-archive.csv').open(encoding='utf-8-sig', newline='') as f:
        snapshot = {r['ARK'] for r in csv.DictReader(f)
                    if r['模型图区'] == '0_48' and r['馆方具体位置'].endswith(f', Vitrine {case}')}
    assert len(snapshot) == historic and set(audit) == set(first) <= snapshot
    assert set(marks) <= snapshot
    assert set(r['ARK'] for r in images) == set(audit)
    assert len({(v['ARK'], v['图像链接']) for v in images}) == len(images)
    for shard, keys in groupby(sorted(audit), lambda a: a[:-3]):
        with gzip.open(folder.parent / 'public' / 'catalog' / (shard + '.json.gz')) as f:
            old = json.load(f)
        for a in keys:
            sheet = audit[a]
            assert sheet['2025年6月位置'] == old[a]['currentLocation']
            earlier = {i: (p['urlImage'], p['copyright']) for i, p in enumerate(old[a]['image'], 1)}
            plates = [v for v in images if v['ARK'] == a]
            assert len(earlier) == int(sheet['2025年馆图数'])
            assert earlier == {int(v['旧图序']): (v['图像链接'], v['旧署名']) for v in plates if v['旧图序']}
            recent = {int(v['馆方图序']): v for v in plates if v['馆方图序']}
            assert sorted(recent) == list(range(1, int(sheet['复核馆图数']) + 1))
            assert first[a]['来源'] == recent[1]['图像链接'] == sheet['馆方主图']
            assert first[a]['署名'] == recent[1]['馆方署名'] == sheet['署名']
            assert len(first[a]['SHA-256']) == 64
            if covers:
                assert sha256((covers / (a + '-0.jpg')).read_bytes()).hexdigest() == first[a]['SHA-256']
    for a, note in readings.items():
        assert note['馆方档案'] == audit[a]['馆藏档案']
        assert note['馆藏号'] == audit[a]['馆藏号'].split(' | ')[0]
        assert a in note['馆方档案']
        for field in ['中文名', '中文介绍', '英文名', '英文介绍']:
            value = note[field].strip()
            assert re.search('[一-龥]' if field.startswith('中文') else '[a-zA-Z]', value), (a, field)
            assert not re.search('估算|置信|偏差|复核|取点|建模|待核|坐标|误差|开发|模型精度|placement|coordinates|placeholder|uncertainty|confidence|https?://', value, re.I), a
    for a, p in marks.items():
        ref = sources[p['参照图编号']]
        assert p['馆藏号'] == audit[a]['馆藏号'].split(' | ')[0]
        assert p['复核分类'] == audit[a]['复核分类'] and p['馆方高度cm'] == audit[a]['高度cm']
        assert int(ref['宽']) * int(p['参照高']) == int(ref['高']) * int(p['参照宽'])
        assert 0 <= int(p['左']) < int(p['取点横']) < int(p['右']) <= int(p['参照宽'])
        assert 0 <= int(p['上']) < int(p['取点纵']) < int(p['下']) <= int(p['参照高'])
        assert p['把握'] in ('高', '较高', '待核') and p['展柜'] == str(case)
    print('Case', case, len(audit), 'records,', len(readings), 'bilingual texts,', len(first), 'covers,', len(images), 'distinct image records')
    print(Counter(p['复核'] for p in images), Counter(p['把握'] for p in marks.values()))


def check(covers=None, references=None):
    for case in (11, 12):
        check_case(case, covers, references)


if __name__ == '__main__':
    check(*(Path(s) for s in sys.argv[1:]))

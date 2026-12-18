"""Check the links, credits and bytes used in the Columns gallery."""
from collections import Counter
import csv
from hashlib import sha256
import json
from ramesside import RENUMBERED
from pathlib import Path
from component_path import component_path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent


def table(name):
    with (HERE / f'645-{name}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def load(name):
    return json.loads((component_path(f'{name}.json')).read_bytes())


def check():
    works = {w['ark']: w for w in load('columnsArt')}
    notes = load('columnsNotes')
    views = load('columnsViews')
    covers = load('roomImages')
    lookups = {r['ARK']: r for r in table('audit')}
    assert len(works) == 4 and len(notes) == 771
    assert works.keys().isdisjoint(notes) and works.keys() | notes.keys() == lookups.keys()
    assert all(len(d['description']) == len(d['title']) == 2 and all(d['description'])
               for d in [*notes.values(), *works.values()])
    readings = json.loads((HERE / '645-readings.json').read_bytes())
    for a, item in readings.items():
        assert all((works.get(a) or notes.get(a))[k] == item[k] for k in ('title','description'))
    updated = load('updatedCovers')
    changed = {a for a, r in lookups.items() if r['复核位置'] != r['2025年6月位置']}
    assert len(changed) == 227 and changed & works.keys() == {'cl010258128'}
    assert [r['id'] for r in sorted(works.values(), key=lambda w: w['id'])] == list(range(1974,1978))
    assert sum(r['复核位置'] == 'non exposé' for r in lookups.values()) == 219
    expected = {}
    for row in table('images'):
        if row['复核图序']:
            key = row['ARK'], row['复核图序']
            assert key not in expected
            expected[key] = row['图片网址'], row['复核署名']
    files = {}
    for ark in notes:
        source = expected[ark, '1']
        if ark in updated:
            link, credit, *_ = updated[ark]
            original = source[0]
            assert link.rsplit('/',3)[0] in {'https://collections.louvre.fr/media/cache/medium',
                                              'https://collections.louvre.fr/media/cache/small'}
            assert link.rsplit('/',3)[1:] == original.rsplit('/',3)[1:] and credit == source[1]
            source = link, credit
            expected[ark, '1'] = source
        files[f'objects/{ark}.jpg'] = ark, covers[ark][:2], source
    for ark, w in works.items():
        files[f"art/{w['id']}.jpg"] = ark, w['pixels'], (w['source'], w['credit'])
    for ark, group in views.items():
        for v in group:
            files[f"views/{v['file']}.jpg"] = ark, v['pixels'], (v['source'], v['credit'])
    counts = Counter()
    for row in table('plates'):
        path = row['离线路径']
        ark = row['ARK']
        previous = lookups[ark]['馆藏号']
        if ark in RENUMBERED:
            assert RENUMBERED[ark][0] == previous
            assert RENUMBERED[ark][1] == row['馆藏号']
        else:
            assert row['馆藏号'] == previous
        assert sha256((ROOT/'public'/path).read_bytes()).hexdigest() == row['SHA-256']
        size = [int(row['宽像素']), int(row['高像素'])]
        source = expected.pop((ark, row['馆方图序']))
        assert source == (row['来源'], row['署名'])
        assert files.pop(path) == (ark, size, source)
        counts['installed' if ark in works else 'archive'] += 1
        counts['large'] += max(size) >= 1500
    assert not files and len(expected) == 797
    assert counts == {'installed': 28, 'archive': 777, 'large': 35}
    assert len(ROOM_VIEWS) == 13
    for photo, digest in ROOM_VIEWS.items():
        assert sha256((ROOT / 'public' / 'rooms' / f'{photo}.jpg').read_bytes()).hexdigest() == digest
    print('645. 775 gallery records, 4 interactive works, 805 local plates and 13 gallery photographs checked.')


ROOM_VIEWS = {
    'columns645': '8b6e0bc376a1d9a352427e2bfdf1d66b491d6056cd26dc8e58444212a0d193a5',
    'east645': '3f4215c71f54f2f40bd4e290242105e8ad453a30735423cbfdb2d41d8c0803c5',
    'west645': '4a25e7aae69f3b3ddae10d38b25116479592e61255bedd59cc148facba823072',
    'southeast645': '576847b5330654ccc08c9f16359e8f7ec4ec036b4a4e858c5c86ca468e6563c3',
    'fortuna645': '0af9e14865d026d008476adb1377a17692181b008ef8d7c908ee12df19136280',
    'jewels645-727': '4480fc6368cad5b60c13eaf15054ec7110c85ef3bea2eb445fecb0ba3e7e54cd',
    'jewels645-728': 'bbe04437e69263d9ff10810ad25e3b978b2642eaa0cdde0ad08b722c561240e0',
    'jewels645-729': 'e60e902a2564cd68b3b542519aaaba0bc677756a0c686f64eaa4d11aa3ae3e9a',
    'jewels645-730': 'bf65caa7caae2322a31a21819648bb617aa7a597400f0dc3fe2c5401cdb29812',
    'jewels645-733': 'd78cfa55886152e5db5c9e259f088c831f5cda7bbdd9e89c96952e8e27f2fa6a',
    'jewels645-737': '561b255c4cb2a5318410993640f2a16851f4001171c30a73a20fa336f487a248',
    'jewels645-739': 'f1c1244c586ae3d03fd5345df779ac13360b77046ee5edb3dfff244084e366c4',
    'jewels645-744': '9cc8d5fbc94ba1610c077a672178f0abfa0ef21193f0bd84663e7696779f02be',
}


if __name__ == '__main__':
    check()

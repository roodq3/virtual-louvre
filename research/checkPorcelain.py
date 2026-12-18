"""Check the 2019 cabinet study against the two dated catalogue snapshots."""
import csv
import json
from hashlib import sha256
from pathlib import Path
from porcelainBays import read, measure, here

root = here.parent


def by_ark(rows):
    records = {d['ARK']: d for d in rows}
    assert len(rows) == len(records)
    return records


def check():
    art = {w['ark']: w for w in json.loads((root / 'src/rooms/porcelain/porcelainArt.json').read_bytes())}
    notes = json.loads((root / 'src/rooms/porcelain/porcelainNotes.json').read_bytes())
    views = json.loads((root / 'src/rooms/porcelain/porcelainViews.json').read_bytes())
    remaining = set(art) | set(notes)
    assert (len(art), len(notes), len(remaining)) == (39, 135, 174)
    for source in read('619-620-sources.csv'):
        n = source['厅号']
        measure(int(n), source, False)
        snapshot = root / 'public/rooms' / ('bay' + source['照片'] + '.jpg')
        assert sha256(snapshot.read_bytes()).hexdigest() == source['SHA-256']
        audit = by_ark(read(n + '-audit.csv'))
        texts = by_ark(read(n + '-readings.csv'))
        with (root / f'reports/Louvre-{n}.csv').open(encoding='utf-8-sig', newline='') as f:
            register = by_ark(list(csv.DictReader(f)))
        assert audit.keys() == texts.keys() == register.keys()
        images = {(v['ARK'], v['复核图序']): v for v in read(n + '-images.csv') if v['复核图序'].isdigit()}
        plates = read(n + '-plates.csv')
        assert len(plates) == (122 if n == '619' else 149)
        positions = read(n + '-bay.csv')
        for a, record in audit.items():
            remaining.remove(a)
            item = art.get(a) or notes[a]
            ref = register[a]
            text = texts[a]
            assert item['title'] == [text['中文名称'], text['英文名称']]
            assert item['description'] == [ref[k+'导读或题材背景'] for k in ('中文', '英文')]
            placed = [v for v in positions if v['ARK'] == a]
            assert bool(placed) == (a in art)
            count = int(record['复核图数'])
            if placed:
                assert item['n'] == n and item['inv'] == record['馆藏号']
                assert item['places'] == [[float(v[k]) for k in ('相对中线米', '相对底线米', '中心X像素',
                                                                   '顶部Y像素', '底部Y像素')] for v in placed]
                assert count == len(views.get(a, [])) + 1
            else:
                count = min(1, count)
            used = [p for p in plates if p['ARK'] == a]
            assert count == len(used) == int(ref['离线图片数']), a
            for i, p in enumerate(used):
                assert p['馆方图序'] == str(i + 1)
                original = images[a, str(i + 1)]
                assert p['来源'] == original['图片网址'] and p['署名'] == original['复核署名'], a
                assert sha256((root / 'public' / p['离线路径']).read_bytes()).hexdigest() == p['SHA-256']
                if placed:
                    image = views[a][i - 1] if i else item
                    assert image['pixels'] == [int(p['宽像素']), int(p['高像素'])]
                    assert image['source'] == p['来源'] and image['credit'] == p['署名']
        print(n, len(audit), 'records', len(plates), 'verified plates')
    assert not remaining


if __name__ == '__main__':
    check()

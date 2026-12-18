"""Compare the published 624 register, display evidence, cover photographs and archive readings."""
from collections import Counter
import csv
from hashlib import sha256
import json
from pathlib import Path
from component_path import component_path

base = Path(__file__).resolve().parent
root = base.parent


def read(p):
    with p.open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def rows(label):
    return read(base / f'624-{label}.csv')


def source(stem):
    return json.loads((component_path(f'{stem}.json')).read_bytes())


def check():
    objects = {w['ark']: w for w in source('augusteArt')}
    assert set(objects) == {'cl010111210'}
    assert objects['cl010111210']['measuredCm'] == [dict(height=285, length=479)]
    for r in rows('references'):
        if r['类型'] == '现场图':
            path = root / 'public' / 'rooms' / f"auguste{r['编号']}.jpg"
            assert sha256(path.read_bytes()).hexdigest() == r['SHA-256']
    inventory = {o['ARK']: o for o in rows('audit')}
    assert len(inventory) == 38
    assert set(source('augusteNotes')) == inventory.keys() - objects.keys()
    local = Counter()
    images = {(p['ARK'], p['复核图序']): p for p in rows('images') if p['复核图序']}
    plates = rows('plates')
    assert len(plates) == len({r['离线路径'] for r in plates}) == 38
    for p in plates:
        k = p['ARK']
        proof = images[k, p['馆方图序']]
        assert p['来源'] == proof['图片网址'] and p['署名'] == proof['复核署名']
        assert p['馆藏号'] == inventory[k]['馆藏号']
        data = (root/'public'/p['离线路径']).read_bytes()
        assert sha256(data).hexdigest() == p['SHA-256']
        local[k] += 1
        if k in objects and p['馆方图序'] == '1':
            w = objects[k]
            assert w['pixels'] == [int(p['宽像素']), int(p['高像素'])]
            assert w['credit'] == p['署名'] and w['source'] == p['来源']
            assert (root/'public'/'art'/f"{w['id']}s.jpg").read_bytes() == data
            assert 'Salle 624 ' in inventory[k]['复核位置']
    assert inventory.keys() == local.keys()
    published = read(root/'reports/Louvre-624.csv')
    assert len(published) == 38 and {p['ARK'] for p in published} == inventory.keys()
    readings = {p['ARK']: p for p in rows('readings')}
    for r in published:
        k = r['ARK']
        assert int(r['离线图片数']) == local[k]
        for language in ['中文', '英文']:
            field = language + '导读'
            assert r[field + '或题材背景'].strip() == readings[k][field].strip(), k
    assert sum('Salle 624 ' in r['复核位置'] for r in inventory.values()) == 38
    assert sum(local.values()) == 38
    from extend624 import project
    assert project() == (base/'624-extensions.csv').read_text(encoding='utf-8-sig')
    print('624: 38 bilingual entries and covers, four additional photographs, projective fit verified.')


if __name__ == '__main__':
    check()

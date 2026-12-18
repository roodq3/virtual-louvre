"""Compare the published 623 register, display evidence, cover photographs and archive readings."""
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
    return read(base / f'623-{label}.csv')


def source(stem):
    return json.loads((component_path(f'{stem}.json')).read_bytes())


def check():
    objects = {w['ark']: w for w in source('schlichtingArt')}
    assert len(objects) == 8
    marks = rows('landmarks')
    assert objects.keys() == {p['ARK（候选组）'] for p in marks if p['判定'] == '可辨'}
    inventory = {o['ARK']: o for o in rows('audit')}
    assert len(inventory) == 140
    assert set(source('schlichtingNotes')) == inventory.keys() - objects.keys()
    local = Counter()
    images = {(p['ARK'], p['复核图序']): p for p in rows('images') if p['复核图序']}
    plates = rows('plates')
    assert len(plates) == len({r['离线路径'] for r in plates}) == 144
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
            assert 'Salle 623 ' in inventory[k]['复核位置']
    assert inventory.keys()-local.keys() == {'cl010102820', 'cl010113084'}
    published = read(root/'reports/Louvre-623.csv')
    assert len(published) == 140 and {p['ARK'] for p in published} == inventory.keys()
    readings = {p['ARK']: p for p in rows('readings')}
    for r in published:
        k = r['ARK']
        assert int(r['离线图片数']) == local[k]
        for language in ['中文', '英文']:
            field = language + '导读'
            assert r[field + '或题材背景'].strip() == readings[k][field].strip(), k
    assert sum('Salle 623 ' in r['复核位置'] for r in inventory.values()) == 125
    assert sum(local.values()) == 144
    print('623: 8 individual targets, 140 bilingual entries, 138 illustrated records, 144 credited plates.')


if __name__ == '__main__':
    check()

"""Compile a case-number crosswalk without inferring shelf positions."""
from pathlib import Path
import csv
import argparse
from hashlib import sha256
from io import StringIO

here = Path(__file__).resolve().parent


def table(n, zone=614):
    with (here/f'{zone}-{n}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def group(location):
    if location == 'non exposé':
        return '未展出'
    base, delim, number = location.partition(', Vitrine ')
    assert 'Salle 614' in base
    return int(number) if delim else '厅内未分柜'


def cases():
    rows = table('audit')
    assert len(rows) == len({r['ARK'] for r in rows}) == 189
    assert sum(int(r['旧图数']) for r in rows) == 996
    assert sum(int(r['复核图数']) for r in rows) == 1005
    assert [r['馆藏号'] for r in rows if group(r['复核位置']) != group(r['2025年6月位置'])] == ['OA 6829']
    by_number = {}
    for r in rows:
        key = group(r['2025年6月位置'])
        by_number.setdefault(key, []).append(r)
    assert set(by_number) == {1,*range(3,20),'厅内未分柜'}
    assert len(by_number['厅内未分柜']) == 5
    assert {r['馆藏号'] for r in by_number[4]} == {'OA 10358',*(f'OA 10358 {i}' for i in range(1,8))}
    out = [['旧档柜号','旧档条数','原位条数','旧图数','复核图数','位置变化','馆藏号','ARK']]
    for key in [1, *range(3,20), '厅内未分柜']:
        group_rows = by_number[key]
        moved = [r['馆藏号'] for r in group_rows if group(r['复核位置']) != key]
        out.append([key, len(group_rows), len(group_rows)-len(moved),
                    *[sum(int(r[k]) for r in group_rows) for k in ('旧图数','复核图数')],
                    ' | '.join(moved), *[' | '.join(r[k] for r in group_rows) for k in ('馆藏号','ARK')]])
    return out


def readings(photos):
    vase = next(r for r in table('audit',618) if r['ARK']=='cl010114450')
    assert vase['复核位置'].endswith('Salle 614 - Galerie Louis XV, Hors vitrine')
    rows = {r['ARK']:r for r in table('audit')+[vase]}
    images = {r['ARK']:r for r in table('images')+table('images',618) if r['复核图序']=='1'}
    labels = table('readings')
    proof = {r['ARK']:r for r in table('comparison')}
    assert len(labels) == len(proof) == 93
    assert {r['ARK'] for r in labels} == set(proof)
    for n in [1,4,5,6,7]:
        assert {a for a,r in rows.items() if r['范围']=='614 厅' and group(r['2025年6月位置'])==n} <= set(proof)
    assert len({r['中文介绍'] for r in labels}) == len({r['English description'] for r in labels}) == 93
    for r in labels:
        ark = r['ARK']
        assert images[ark]['图片网址']==proof[ark]['图片网址']
        assert images[ark]['复核署名']==proof[ark]['复核署名']
        assert r['馆藏号']==proof[ark]['馆藏号']==rows[ark]['馆藏号']
        assert rows[ark]['范围']==proof[ark]['档案范围']
        assert len(r['中文介绍'])>=35 and len(r['English description'])>=100
        if photos:
            from PIL import Image
            path = photos/(ark+'.jpg')
            assert sha256(path.read_bytes()).hexdigest()==proof[ark]['SHA-256']
            with Image.open(path) as image:
                assert image.size==(int(proof[ark]['图宽']),int(proof[ark]['图高']))
                image.verify()


if __name__ == '__main__':
    args = argparse.ArgumentParser()
    args.add_argument('--photos',type=Path)
    args.add_argument('--write',action='store_true')
    opts=args.parse_args()
    readings(opts.photos)
    text=StringIO()
    csv.writer(text).writerows(cases())
    target=here/'614-cases.csv'
    data=text.getvalue().encode('utf-8-sig')
    if opts.write:
        target.write_bytes(data)
    assert target.read_bytes()==data
    print('614. Verified 189 historical records, 18 numbered groups, 93 readings and picture credits.')


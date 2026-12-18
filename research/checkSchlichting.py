"""Validate the Schlichting catalogue, current locations and the two case studies."""
from collections import Counter
import csv
from hashlib import sha256
from pathlib import Path
import io
import re
import sys

here = Path(__file__).resolve().parent


def rows(stem):
    with (here/('623-'+stem+'.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def locations(records, marks, media):
    out = io.StringIO(newline='')
    writer = csv.writer(out)
    writer.writerow(['ARK', '馆藏号', '原柜号', '复核厅号或地点', '复核柜号', '本厅照片匹配', '本次复核本地图数',
                     '修订日', '馆方档案'])
    counts = Counter()
    def cabinet(location):
        match = re.search(r'Vitrine (\d+[AB]?)$', location)
        return match[1] if match else ''

    for key, r in records.items():
        old = r['2025年6月位置']
        new = r['复核位置']
        assert 'Salle 623 ' in old
        hall = re.search(r'Salle (\d+) ', new)
        label = hall[1] if hall else new
        counts[label] += 1
        if label != '623':
            assert key not in marks
        writer.writerow([key, r['馆藏号'], cabinet(old), label, cabinet(new),
                         marks.get(key, '未复核柜面' if label == '623' else '不列入本厅'),
                         media[key], r['修订日'], r['馆方档案']])
    assert counts == {'623':125, '605':6, '617':1, 'non exposé':6, 'Agen (France), Église des Jacobins':2}
    report = here/'623-locations.csv'
    content = out.getvalue().encode('utf-8-sig')
    if '--write' in sys.argv:
        report.write_bytes(content)
    assert report.read_bytes() == content
    print('Reconciled', counts)


def verify():
    all_records = rows('audit')
    archive = {r['ARK']: r for r in all_records}
    audit = {k:r for k,r in archive.items() if 'Salle 623 ' in r['复核位置']
             and r['复核位置'].endswith(('Vitrine 4', 'Vitrine 8'))}
    assert len(audit) == 39
    notes = rows('readings')
    assert len(archive) == len(all_records) == len(notes) == 140
    assert set(archive) == {r['ARK'] for r in notes}
    for row in notes:
        src = archive[row['ARK']]
        assert all(row.values()) and row['馆藏号'] == src['馆藏号']
        assert row['馆方档案'] == src['馆方档案']
        assert not re.search('偏差|误差|模型|取点|投影|像素|待核|placeholder|prototype',str(row),re.I)
    group = {r['ARK']: r for r in rows('rohan')}
    old = 'cl010117475'
    assert len(group) == 10 and group[old]['馆方位置'] == 'non exposé' and old not in audit
    assert set(audit) & set(group) == set(group) - {old,'cl010100696'}
    links = {(r['ARK'],r['复核图序']):r for r in rows('images') if r['复核图序'].isdigit()}
    refs = rows('references')
    assert len(refs) == 49 and len({r['存放位置'] for r in refs}) == len(refs)
    media = Counter()
    photos = {}
    for ref in refs:
        key = ref['编号']
        path = here/ref['存放位置']
        assert sha256(path.read_bytes()).hexdigest() == ref['SHA-256'], path
        if ref['记录或照片'] in ('现场图','馆方厅照'):
            photos[key] = tuple(int(ref[k]) for k in ('宽像素','高像素'))
            continue
        n = ref['图序']
        if ref['记录或照片'] == '对照图':
            assert key == old
            assert ref['馆方图或照片'] == group[old]['图版资料'].split(' | ')[int(n)-1]
            assert ref['署名'] == group[old]['署名'].split(' | ')[int(n)-1]
            continue
        source = links[key,n]
        # OA 10039 is kept only as evidence of transfer, to case 4 of room 605.
        assert key in set(audit) | {'cl010100738'} and ref['馆方图或照片'] == source['图片网址']
        assert ref['署名'] == source['复核署名']
        assert ref['修订日或照片日期'] == archive[key]['修订日']
        assert int(n) == media[key]+1
        media[key] += 1
    for key, r in audit.items():
        assert media[key] == (1 if r['复核位置'].endswith(' 4') else int(r['复核图数']))
    assert {k for k in audit if not media[k]} == {'cl010102820','cl010113084'}
    assert set(photos) == {'291810','46427437','78757368'}
    seen = {}
    unlinked = []
    for row in rows('landmarks'):
        case = row['柜号']
        kind = row['判定']
        ks = row['ARK（候选组）'].split(' | ')
        if kind == '未关联':
            assert ks == ['-']
            unlinked.append(row)
        else:
            assert row['馆藏号（候选组）'].split(' | ') == [audit[k]['馆藏号'] for k in ks]
            for k in ks:
                assert audit[k]['复核位置'].endswith('Vitrine '+case)
                if kind != '近照':
                    assert k not in seen
                    seen[k] = kind
        if kind == '待核':
            assert row['照片编号'] == row['横纵像素（自左上）'] == '-'
            continue
        a, b = photos[row['照片编号']]
        points = row['横纵像素（自左上）'].split()
        assert 0 < len(points) <= len(ks)
        if len(ks)>1:
            assert kind == '组内待分'
        for pair in points:
            x, y = map(int,pair.split(','))
            assert 0 <= x < a and 0 <= y < b
    assert set(seen) == set(audit)
    assert len(unlinked) == 1 and unlinked[0]['画面位置'] == '横板右端'
    assert 'Salle 605 ' in archive['cl010100738']['复核位置'] and media['cl010100738'] == 1
    locations(archive, seen, media)
    for case in ('4','8'):
        print(case,Counter(v for k,v in seen.items() if audit[k]['复核位置'].endswith('Vitrine '+case)))
    print(len(notes),'readings,',len(refs),'verified photographs')
    return {r['馆藏号']:r for r in audit.values()}


def size(rows, key, measure):
    return float(re.search(measure + r' ([0-9,]+) cm', rows[key]['尺寸'])[1].replace(',', '.'))


def cabinet8(records):
    # Local vertical scales in two columns of photo 291810. Upper plates
    # are treated as a group with a range of diameters. The two lower
    # plates have different decorations and provide independent checks.
    group = [size(records,'OA 9951 '+str(i),'Diamètre') for i in (2,3,4,6,7,8,9)]
    assert min(group) == 24.5 and max(group) == 24.6
    lines = [
        ('左上','罗昂餐盘',50,107,group),
        ('左中','罗昂餐盘',147,204,group),
        ('左下','OA 7195',306,364,[size(records,'OA 7195','Diamètre')]),
        ('右上','罗昂餐盘',10,76,group),
        ('右中','罗昂餐盘',131,197,group),
        ('右下','OA 11043',316,384,[size(records,'OA 11043','Diamètre')]),
    ]
    out = io.StringIO(newline='')
    writer = csv.writer(out)
    writer.writerow(['部位','参照','上缘Y','下缘Y','直径下界厘米','直径上界厘米','像素每米下界','像素每米上界'])
    scales = {'左':[], '右':[]}
    for name, key, top, base, diameters in lines:
        low, high = min(diameters),max(diameters)
        # Two pixels' reading uncertainty at both upper and lower edges.
        bounds = [(base-top-4)*100/high,(base-top+4)*100/low]
        writer.writerow([name,key,top,base,low,high,*[round(v,2) for v in bounds]])
        scales[name[0]].extend(bounds)
    for side, top, base in [('左',217,271),('右',213,278)]:
        values = scales[side]
        print(side,'shelf silhouette at wall scale in cm',
              round((base-top-4)*100/max(values),1),round((base-top+4)*100/min(values),1))
    target = here/'623-8-scale.csv'
    content = out.getvalue().encode('utf-8-sig')
    if '--write' in sys.argv:
        target.write_bytes(content)
    assert target.read_bytes() == content


if __name__ == '__main__':
    cabinet8(verify())

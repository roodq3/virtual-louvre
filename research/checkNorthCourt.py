"""Compare the June 2025 archive with a second set of dated Louvre notices.
With a local directory of ARK.json responses, also check each current source.
Use --write only to refresh the two research CSVs from that directory.
"""
import argparse
from collections import Counter
import csv
from datetime import date
import gzip
from hashlib import sha256
import json
from pathlib import Path
from component_path import component_path

here = Path(__file__).resolve().parent
root = here.parent
record_fields = ['ARK', '图区', '馆藏号', '题名', '2025年6月位置', '复核位置', '馆方修订日',
                 '旧图数', '复核图数', '共同图数', '尺寸', '馆方档案', '馆方数据', '复核日']
image_fields = ['ARK', '馆方图序', '旧图序', '图像链接', '馆方署名', '旧署名']


def table(name, fields, records=None):
    path = here / ('327-landing-' + name + '.csv')
    if records is not None:
        with path.open('w', encoding='utf-8-sig', newline='') as output:
            writer = csv.writer(output)
            writer.writerow(fields)
            writer.writerows(records)
    with path.open(encoding='utf-8-sig', newline='') as source:
        reader = csv.reader(source)
        assert next(reader) == fields
        return list(reader)


def installed(readings, plates):
    """Check both editions against the files actually served by the tour."""
    rooms = {row[0]:row for row in readings if row[1] == '0_37'}
    current = {(ark, seq):(url, credit) for ark,seq,_,url,credit,_ in plates if ark in rooms}
    def source(name):
        return json.loads((component_path((name + '.json'))).read_bytes())
    works = {w['ark']:w for w in source('northCourtArt')}
    cabinet = source('northCourtNotes')
    assert set(works).isdisjoint(cabinet) and set(works) | set(cabinet) == set(rooms)
    expected = {}
    for ark, item in works.items():
        expected['art/' + str(item['id']) + '.jpg'] = (ark, item['pixels'], item['source'], item['credit'])
    for ark, views in source('northCourtViews').items():
        for item in views:
            expected['views/' + item['file'] + '.jpg'] = (ark, item['pixels'], item['source'], item['credit'])
    sizes = source('roomImages')
    for ark in cabinet:
        expected['objects/' + ark + '.jpg'] = (ark, sizes[ark][:2], *current[ark, '1'])
    seen = set()
    with (here/'327-plates.csv').open(encoding='utf-8-sig', newline='') as source_file:
        for row in csv.DictReader(source_file):
            ark, seq, path = row['ARK'], row['馆方图序'], row['离线路径']
            assert row['馆藏号'] == rooms[ark][2]
            url, credit = current[ark, seq]
            assert (url, credit) == (row['来源'], row['署名'])
            assert expected.pop(path) == (ark, [int(row['宽像素']), int(row['高像素'])], url, credit)
            assert sha256((root/'public'/path).read_bytes()).hexdigest() == row['SHA-256'], path
            seen.add((ark,url))
    assert not expected and len(seen) == 192
    old = {(r[0],r[3]) for r in plates if r[0] in rooms and r[2]}
    extra = {(a,v['url']) for a,values in source('northCourtExtra').items() for v in values}
    assert len(extra) == 16 and extra == {(a,u) for (a,_),(u,_) in current.items()} - old - seen
    print('327: 192 local plates with matching checksums and credits, 16 additional links')


def collect(cache=None, refresh=False):
    assert not refresh or cache is not None
    with gzip.open(root / 'public/archive.json.gz') as f:
        archive = json.load(f)
    selected = [(row['ark'],archive['places'][row['ref']]) for row in archive['rows']
                if archive['places'][row['ref']]['key'] in ('0_37','1_106')]
    assert Counter(p['key'] for _,p in selected) == {'0_37':165, '1_106':3}
    readings, plates = [], []
    if not refresh:
        registered = table('audit', record_fields)
        linked = table('images', image_fields)
        assert [r[0] for r in registered] == [a for a,_ in selected]
        lookups = {r[0]:r for r in registered}
    last = None
    for ark, place in selected:
        if last != ark[:-3]:
            last = ark[:-3]
            with gzip.open(root/'public/catalog'/(last+'.json.gz')) as f:
                shard = json.load(f)
        old = shard[ark]
        assert old['currentLocation'] == place['location']
        earlier = {v['urlImage']:(str(i),v['copyright']) for i,v in enumerate(old['image'],1)}
        if cache:
            data = json.loads((cache/(ark+'.json')).read_bytes())
            assert data['arkId'] == ark
            views = [(v['urlImage'],v['copyright']) for v in data['image']]
            sizes = ' · '.join(' '.join((v['type'],str(v['value']),v['unit'])) for v in data['dimension'])
            inv = data['objectNumber'][0]['value']
            title = data['title']
            current, revision = data['currentLocation'],data['modified ']
            assert old['url']==data['url']
        else:
            row = lookups[ark]
            inv,title,current,revision,sizes = row[2],row[3],row[5],row[6],row[10]
            views = [(v[3],v[4]) for v in linked if v[0] == ark]
        common = 0
        for j,(url,credit) in enumerate(views,1):
            assert url.startswith('https://collections.louvre.fr/') and credit
            before, previous_credit = earlier.get(url,('',''))
            common += bool(before)
            plates.append([ark,str(j),before,url,credit,previous_credit])
        readings.append([ark,place['key'],inv,title,old['currentLocation'],current,revision,
                         str(len(old['image'])),str(len(views)),str(common),sizes,old['url'],old['url']+'.json',
                         date.today().isoformat() if refresh else lookups[ark][-1]])
    if refresh:
        registered = table('audit',record_fields,readings)
        linked = table('images',image_fields,plates)
    assert readings == registered and linked == plates
    for key in ['0_37','1_106']:
        group=[r for r in readings if r[1]==key]
        print(key,len(group),'records',sum(r[4]==r[5] for r in group),'matching locations',
              'old, new, shared photos',*(sum(int(r[j]) for r in group) for j in (7,8,9)))
    print('Images checked',len(plates))
    if not refresh:
        installed(readings, plates)


if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('cache',nargs='?',type=Path)
    parser.add_argument('--write',action='store_true')
    args=parser.parse_args()
    collect(args.cache,args.write)


"""Reproduce the illustrated studies of rooms 634–640.
The source folder must contain CD201291.jpg, <ARK>.jpg and <ARK>-<n>.jpg
for subsequent views. --verify also works without the original folder.
"""
import argparse
import base64
import csv
import hashlib
import io
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TEMPLATE = ROOT / 'thinite634.html.in'
START = b'<script id="plates" type="application/json">'


GALLERIES = {
    640: ('1_107', 108, 'CD201327', 21, 21, {0: 3, 4: 1, 5: 3, 6: 1, 7: 3, 8: 3, -2: 6, -3: 1}),
    639: ('1_108', 61, '_MG_9949', 61, 102, {1: 1, 3: 5, -1: 55}),
    638: ('1_105', 22, 'AD100321', 22, 74, {
        0: 1, 1: 1, 2: 11, 3: 7, 4: 1, 5: 1,
    }),
    637: ('1_104', 330, 'CD201316', 23, 125, {
        0: 2, 4: 3, 5: 8, 6: 1, 7: 3, 8: 5, 14: 1,
    }),
    636: ('1_103', 288, 'CD201308', 20, 126, {
        0: 6, 1: 2, 2: 7, 3: 1, 4: 1, 8: 1, 9: 1, 13: 1,
    }),
    634: ('1_102', 691, 'CD201291', 42, 104, {0: 1, 2: 15, 3: 23, 5: 1, -1: 2}),
    635: ('1_101', 250, 'CD100846', 63, 106, {
        0: 6, 1: 3, 2: 7, 3: 3, 4: 6, 5: 2, 6: 1, 7: 1, 8: 4, 10: 1, 11: 1, 12: 2, 13: 6,
        14: 1, 15: 1, 16: 2, 17: 5, 18: 1, 19: 10,
    }),
}


def rows(name, number=634):
    with (ROOT / f'{number}-{name}.csv').open(encoding='utf-8-sig', newline='') as src:
        return list(csv.DictReader(src))


def index(name, number=634):
    records = rows(name, number)
    found = {r['ARK']: r for r in records}
    assert len(found) == len(records)
    return found


def build(read=None, number=634):
    zone, total, photo_id, selected, image_count, cases = GALLERIES[number]

    def photo(path, row, room=False):
        prefix = '' if room else '图版'
        width, height = [int(row[prefix + k + '像素']) for k in ('宽', '高')]
        source = row['图像' if room else '馆方链接']
        credit = row['作者或版权字段' if room else '署名']
        assert width > 0 and height > 0 and credit
        assert source.startswith('https://collections.louvre.fr/media/')
        assert re.fullmatch('[0-9a-f]{64}', row['SHA-256'])
        result = dict(width=width, height=height, credit=credit, source=source)
        if read:
            from PIL import Image
            image = read(path)
            assert hashlib.sha256(image).hexdigest() == row['SHA-256'], path
            with Image.open(io.BytesIO(image)) as im:
                assert im.format == 'JPEG' and im.size == (width, height)
                im.verify()
            result['data'] = 'data:image/jpeg;base64,' + base64.b64encode(image).decode('ascii')
        return result

    room, = rows('photos', number)
    assert room['照片编号'] == photo_id
    result = dict(room=photo(photo_id, room, True), items=[], points=[])
    works, readings = index('selections', number), index('readings', number)
    assert len(works) == selected and works.keys() == readings.keys()
    sources = rows('seen', number)
    assert len(sources) == image_count and {r['ARK'] for r in sources} == works.keys()
    with (ROOT.parent / 'reports/Louvre-archive.csv').open(newline='', encoding='utf-8-sig') as src:
        original = {r['ARK']: r for r in csv.DictReader(src) if r['模型图区'] == zone}
    assert len(original) == total
    places = {'Hors vitrine': 0, "Galerie d'étude": -1, **{f'Vitrine {n}': n for n in cases if n > 0}}
    if number == 640:
        places.update({'Plafonds': -2, 'Salle 640': -3})
        dated = index('audit', number)
        assert dated.keys() == original.keys()
        assert {a for a, r in dated.items() if 'Salle 640 ' in r['复核位置']
                and 'Vitrine ge' not in r['复核位置']} == works.keys()
    elif number == 639:
        places['Vitrine ge 1'] = -1
        assert original.keys() == works.keys()
    elif number in (636, 637):
        # Cabinet lettering is significant. The study case ge 1 is not case 1.
        assert {k for k, v in original.items() if places.get(v['馆方具体位置'].split(', ')[-1]) in cases} == works.keys()
    else:
        assert {k for k, v in original.items() if 'Vitrine ge' not in v['馆方具体位置']} == works.keys()
    matches = rows('sightings', number)
    pins = {r['ARK'] for r in matches if r['ARK']}
    for a, r in works.items():
        b = readings[a]
        assert r['馆藏号'] == b['馆藏号']
        assert r['复核位置'] == original[a]['馆方具体位置']
        if number == 640 and b['收录范围'] == 'Salle 640':
            assert r['复核位置'].endswith('Salle 640 - Le Nouvel Empire - Toutankhamon et ses successeurs')
        else:
            assert r['复核位置'].endswith(', ' + b['收录范围'])
        assert r['馆方档案'] == b['馆方档案'] and r['馆方档案'].endswith('/' + a)
        item = dict(ark=a, inv=r['馆藏号'], fr=r['题名'], case=places[b['收录范围']],
                    title=[b['中文名称'], b['英文名称']], note=[b['中文导读'], b['英文导读']],
                    url=r['馆方档案'], images=[])
        assert all(item['title']) and len(item['note'][0]) >= 25 and len(item['note'][1]) >= 65
        assert not re.search(r'复核|误差|坐标|偏差|模型|uncertainty|placement error', ' '.join(item['note']))
        for i, p in enumerate((v for v in sources if v['ARK'] == a), 1):
            assert int(p['复核图序']) == i and p['馆藏号'] == r['馆藏号']
            item['images'].append(photo(a if i == 1 else f'{a}-{i}', p))
        expected = int(r['复核图数']) if number in (634, 636) or a in pins else 1
        if number in (637, 638):
            expected = min(6, int(r['复核图数']))
        if number == 640:
            expected = 1
        if number == 639:
            expected = 1 if item['case'] == -1 else int(r['复核图数'])
        assert len(item['images']) == expected > 0
        result['items'].append(item)
    assert Counter(w['case'] for w in result['items']) == cases
    if number == 634:
        assert {r['ARK'] for r in matches} == {'cl010012035', 'cl010017400', ''} and len(matches) == 3
    else:
        assert pins < works.keys() and len(pins) == len(matches) == {635: 7, 636: 13, 637: 19, 638: 7, 639: 5, 640: 10}[number]
    for p in matches:
        assert p['照片编号'] == room['照片编号']
        l, t, r, b = [int(p[k]) for k in ('左', '上', '右', '下')]
        assert 0 < l < r < 2200 and 0 < t < b < result['room']['height']
        if p['ARK']:
            assert works[p['ARK']]['馆藏号'] == p['馆藏号'] and p['范围'] == '单件'
        else:
            assert p['范围'] == 'Vitrine 2'
        result['points'].append(dict(ark=p['ARK'], x=(l+r)/2, y=(t+b)/2))
    return result


def compare_records(number=634):
    """Connect the illustrated readings to the later register and full image table."""
    audit = index('audit', number)
    assert len(audit) == GALLERIES[number][1]
    refs = {(p['ARK'], p['复核图序']): p for p in rows('images', number) if p['复核图序']}
    gallery = index('selections', number)
    from ramesside import KINGDOM_NUMBERS, RENUMBERED
    for a, y in gallery.items():
        x = audit[a]
        for k in ('馆藏号', '复核位置', '修订日', '尺寸', '复核图数', '馆方档案'):
            if number == 638 and k == '馆藏号' and a in RENUMBERED:
                assert (x[k], y[k]) == RENUMBERED[a][:2]
            elif number == 635 and k == '馆藏号' and a in KINGDOM_NUMBERS:
                assert (x[k], y[k]) == KINGDOM_NUMBERS[a][:2]
            else:
                assert x[k] == y[k], (a, k)
    assert sum(k[0] in gallery for k in refs) == {634: 104, 635: 388, 636: 126, 637: 226, 638: 144, 639: 235, 640: 124}[number]
    for p in rows('seen', number):
        x = refs[(p['ARK'], p['复核图序'])]
        assert p['馆方链接'] == x['图片网址'] and p['署名'] == x['复核署名']
    print('Changes in the study collection:', Counter(
        (w['2025年6月位置'].split(', ')[-1], w['复核位置'].split(', ')[-1])
        for w in audit.values() if w['2025年6月位置'] != w['复核位置']
    ))



def render(data, number=634):
    payload = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    page = TEMPLATE.read_text(encoding='utf-8')
    if number in (635, 636, 637, 638, 639, 640):
        title, en = {
            635: ('古王国时期', 'Old Kingdom Egypt'),
            636: ('中王国时期', 'Middle Kingdom Egypt'),
            637: ('新王国的开端', 'Early New Kingdom'),
            638: ('阿肯那顿和娜芙蒂蒂时代', 'The Age of Akhenaten and Nefertiti'),
            640: ('图坦卡蒙及其继承者', 'Tutankhamun and his successors'),
            639: ('图坦卡蒙及其继承者', 'Tutankhamun and his successors'),
        }[number]
        page = (page.replace('634', str(number)).replace('早王朝时期', title)
                .replace('Early Dynastic Egypt', en)
                .replace('[0, 2, 3, 5, -1]', json.dumps(list(GALLERIES[number][5]))))
        # Four adjacent sculptures overlap in the photograph. Centre each
        # pin on the visible upper body and keep a full-width view on mobile.
        page = page.replace('    </style>', '''      #angles { flex-wrap: wrap; }
      @media (max-width: 800px) {
        #room { min-width: 730px; }
        .photo-scroll { overflow-x: auto; max-width: 100%; }
        .pin { width: 24px; height: 24px; }
      }
    </style>''')
        page = page.replace('<div id="room">', '<div class="photo-scroll"><div id="room">', 1)
        page = page.replace('<div class="byline">', '</div><div class="byline">', 1)
    if number == 636:
        # The top and bottom shelf in case 2 would otherwise share click
        # targets at common desktop widths. Anchor leaders to source pixels.
        page = page.replace('    </style>', '''      #room { min-width: 712px; }
      .photo-scroll { overflow-x: auto; max-width: 100%; }
      .pin[data-ark] { --lead: 17px; transform: translate(-50%, calc(-100% - var(--lead))); }
      .pin[data-ark]::after { height: calc(var(--lead) - 1px); }
      .pin[data-ark="cl010006751"] { --lead: 5px; }
      .pin[data-ark="cl010004690"] { --lead: 40px; }
      .pin[data-ark="cl010010164"] { --lead: 58px; }
      .pin[data-ark="cl010009688"] { --lead: 40px; }
      .pin[data-ark="cl010011896"] { transform: translate(-50%, 14px); }
      .pin[data-ark="cl010011896"]::after { bottom: 100%; top: auto; height: 14px; }
    </style>''')
    if number == 637:
        # Different leader lengths distinguish both shallow bowls and
        # the two groups of overlapping sculptures at either end.
        page = page.replace('    </style>', """      #room { min-width: 778px; }
      .photo-scroll { overflow-x: auto; max-width: 100%; }
      .pin[data-ark] { --lead: 16px; transform: translate(-50%, calc(-100% - var(--lead))); }
      .pin[data-ark]::after { height: calc(var(--lead) - 1px); }
      .pin[data-ark="cl010025023"], .pin[data-ark="cl010008069"] { --lead: 49px; }
      .pin[data-ark="cl010007111"] { --lead: 43px; }
      .pin[data-ark="cl010007314"] { --lead: 6px; }
      .pin[data-ark="cl010018034"] { --lead: 51px; }
      .pin:is([data-ark="cl010008949"], [data-ark="cl010027517"], [data-ark="cl010036097"],
              [data-ark="cl010008108"]) { transform: translate(-50%, 18px); }
      .pin:is([data-ark="cl010008949"], [data-ark="cl010027517"], [data-ark="cl010036097"],
              [data-ark="cl010008108"])::after { bottom: 100%; top: auto; height: 18px; }
    </style>""")
    if number == 639:
        page = page.replace("t('研究陈列区', 'Study gallery')", "t('研究陈列区 · ge 1 号柜', 'Study gallery · Case ge 1')")
        page = page.replace('    </style>', '''      #room { min-width: 690px; }
      .photo-scroll { overflow-x: auto; max-width: 100%; }
      .pin[data-ark="cl010032698"] { transform: translate(-50%, calc(-100% - 49px)); }
      .pin[data-ark="cl010032698"]::after { height: 48px; }
    </style>''')
    if number == 640:
        page = (page.replace("t('独立陈列', 'Freestanding')", "t('柜外作品', 'Outside cases')")
                .replace("n === -1", "n === -2 ? t('天顶画', 'Ceiling paintings') : n === -3")
                .replace("t('研究陈列区', 'Study gallery')", "t('展墙', 'Gallery wall')"))
        # The upper edge of the round-headed stela touches the glass
        # reflection. Place its pin above the other two. In case 5 keep the
        # pin for the partially hidden couple below the glass shelf.
        page = page.replace('    </style>', """      .photo-scroll { max-width: 100%; overflow-x: auto; }
      @media (min-width: 801px) and (max-width: 1119px) {
        .pin { width: 22px; height: 22px; }
      }
      .pin[data-ark="cl010022054"], .pin[data-ark="cl010005689"] {
        transform: translate(-50%, calc(-100% - 69px));
      }
      .pin[data-ark="cl010022054"]::after, .pin[data-ark="cl010005689"]::after { height: 68px; }
      .pin[data-ark="cl010006306"] { transform: translate(-50%, 22px); }
      .pin[data-ark="cl010006306"]::after { top: auto; bottom: 100%; height: 21px; }
    </style>""")
    return page.replace('__PLATES__', payload).encode('utf-8')


def verify(path, number=634):
    html = path.read_bytes()
    data = json.loads(html.split(START, 1)[1].split(b'</script>', 1)[0])
    photos = {GALLERIES[number][2]: data['room']['data']}
    for w in data['items']:
        for n, view in enumerate(w['images'], 1):
            photos[w['ark'] + ('' if n == 1 else '-' + str(n))] = view['data']
    assert len(photos) == 1 + GALLERIES[number][4]
    del data
    original = build(lambda key: base64.b64decode(photos[key].split(',', 1)[1], validate=True), number)
    assert render(original, number) == html
    print('All', GALLERIES[number][4], 'object photographs and the room photograph verified against source digests.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--verify', type=Path)
    parser.add_argument('--photos', type=Path)
    parser.add_argument('--output', type=Path)
    parser.add_argument('--audit', action='store_true')
    parser.add_argument('--room', type=int, choices=GALLERIES, default=634)
    args = parser.parse_args()
    if args.audit:
        compare_records(args.room)
    if args.verify:
        verify(args.verify, args.room)
    elif args.photos:
        data = build(lambda k: (args.photos / (k + '.jpg')).read_bytes(), args.room)
        if args.output:
            with args.output.open('xb') as file:
                file.write(render(data, args.room))
            del data
            verify(args.output, args.room)
    elif args.output:
        parser.error('Supply originals with --photos')
    else:
        build(number=args.room)
    print('Verified room', args.room, 'bilingual records and image index', GALLERIES[args.room][3:5])


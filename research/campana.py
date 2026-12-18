"""Build and verify the dated Campana plate viewers from historical catalogue and photo records."""
from collections import Counter
from pathlib import Path
from PIL import Image
from thinite634 import START, TEMPLATE, rows, index
import argparse
import base64
import csv
import hashlib
import io
import json
import re

ROOT = Path(__file__).resolve().parent
# Historical cases in the June 2025 collection snapshot. The photographed
# display predates it. A photographed object needs an independent sighting.
CASES = {651: {26: 2, 25: 2, 23: 6}, 652: {7: 4, 6: 7},
         653: {15: 9, 16: 9, 17: 15, 18: 10}, 654: {13: 1, 14: 25, 15: 8},
         655: {19: 9, 20: 21}}
PHOTOS = {651: '78590667', 652: '78663686', 653: '78590251', 654: '78590081', 655: '78589935'}
# Number of catalogue records, alternative views, verified sightings.
COUNTS = {651: (222, 15, 2), 652: (216, 7, 7), 653: (178, 19, 8), 654: (169, 0, 8),
          655: (228, 0, 4)}
DETAILS = {653: (1940, 930, 760, 640), 654: (0, 535, 1610, 1000), 655: (1550, 990, 641, 505)}
ROOM_IDS = {651: 291836, 652: 291837, 653: 291838, 654: 291839, 655: 291840}
SECOND_PHOTO = {653: '78589776'}


def build(number, read):
    total, views, sightings = COUNTS[number]
    def image(row, key, gallery=False):
        url = row['图像' if gallery else '来源']
        assert url.startswith('https://upload.wikimedia.org/' if gallery else 'https://collections.louvre.fr/media/')
        credit = row['作者或版权字段' if gallery else '署名']
        size = [int(row[k+'像素' if gallery else k]) for k in '宽高']
        data = read(key)
        assert hashlib.sha256(data).hexdigest() == row['SHA-256'], key
        with Image.open(io.BytesIO(data)) as original:
            assert list(original.size) == size and (original.format == 'JPEG' or gallery and original.format == 'MPO')
            original.verify()
        return dict(width=size[0], height=size[1], source=url, credit=credit,
                    data='data:image/jpeg;base64,' + base64.b64encode(data).decode('ascii'))

    photo, *other = rows('photos', number)
    assert [row['照片编号'] for row in other] == ([SECOND_PHOTO[number]] if number in SECOND_PHOTO else [])
    assert photo['照片编号'] == PHOTOS[number]
    room = image(photo, PHOTOS[number], True)
    seen = index('seen', number)
    readings = index('readings', number)
    pins = index('sightings', number)
    with (ROOT / 'campana-views.csv').open(encoding='utf-8-sig', newline='') as f:
        angles = [r for r in csv.DictReader(f) if r['厅号'] == str(number)]
    museum = {(r['ARK'],r['复核图序']):r for r in rows('images', number) if r['复核图序']}
    assert len(angles) == views
    assert all(r['ARK'] in seen for r in angles)
    assert pins.keys() < readings.keys() == seen.keys()
    assert len(pins) == sightings
    with (ROOT.parent / 'reports/Louvre-archive.csv').open(encoding='utf-8-sig', newline='') as f:
        archive = {r['ARK']: r for r in csv.DictReader(f) if r['模型厅号'] == str(number)}
    assert len(archive) == total
    result = dict(room=room, items=[], points=[])
    scenes = {PHOTOS[number]: result}
    if other:
        key = SECOND_PHOTO[number]
        result['alternate'] = scenes[key] = dict(room=image(other[0], key, True), points=[],
            detail=dict(x=345, y=795, width=980, height=795))
    if number in DETAILS:
        x, y, width, height = DETAILS[number]
        assert 0 <= x < x + width <= room['width'] and 0 <= y < y + height <= room['height']
        result['detail'] = dict(x=x, y=y, width=width, height=height)
    for ark, reading in readings.items():
        record, plate = archive[ark], seen[ark]
        case = int(plate['柜号'])
        assert record['馆藏编号'].split(' / ')[0] == reading['馆藏号'] == plate['馆藏号']
        assert record['首图链接'] == plate['来源'] and record['图像署名'] == plate['署名']
        assert record['馆方链接'].endswith('/'+ark) and plate['厅号'] == str(number)
        assert re.search(r'Vitrine '+str(case)+r'\b', record['馆方具体位置'])
        note = [reading[lang+'导读'] for lang in ['中文','英文']]
        assert len(note[0]) >= 25 and len(note[1]) >= 65
        assert not re.search('复核|偏差|坐标|误差|模型|uncertainty|placement error', ' '.join(note))
        result['items'].append(dict(ark=ark, inv=reading['馆藏号'], fr=record['法文题名'], case=case,
                                    title=[reading['中文名称'], reading['英文名称']], note=note,
                                    images=[image(plate, ark)], url=record['馆方链接']))
        for pos, row in enumerate((v for v in angles if v['ARK'] == ark), 2):
            assert int(row['图序']) == pos
            plate_ref = museum[ark, str(pos)]
            assert row['来源'] == plate_ref['图片网址'] and row['署名'] == plate_ref['复核署名']
            result['items'][-1]['images'].append(image(row, ark+'-'+str(pos)))
        if ark in pins:
            p = pins[ark]
            view = scenes[p['照片编号']]
            assert p['馆藏号'] == plate['馆藏号'] and p['匹配依据']
            l, t, r, b = [int(p[k]) for k in ['左','上','右','下']]
            assert 0 < l < r < view['room']['width'] and 0 < t < b < view['room']['height']
            if 'detail' in view:
                box = view['detail']
                assert 0 <= box['x'] <= l < r <= box['x'] + box['width'] <= view['room']['width']
                assert 0 <= box['y'] <= t < b <= box['y'] + box['height'] <= view['room']['height']
            view['points'].append(dict(ark=ark, x=(l+r)/2, y=(t+b)/2))
    assert Counter(w['case'] for w in result['items']) == CASES[number]
    return result


def render(number, data):
    payload = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    page = TEMPLATE.read_text(encoding='utf-8')
    numeral = ('V', 'IV', 'III', 'II', 'I')[number - 651]
    page = (page.replace('634', str(number)).replace('早王朝时期', '坎帕纳长廊 '+numeral)
            .replace('Early Dynastic Egypt', 'Galerie Campana '+numeral)
            .replace('[0, 2, 3, 5, -1]', json.dumps(list(CASES[number])))
            .replace("t('叙利馆 · 一层', 'SULLY · LEVEL 1')", "t('叙利馆 · 一层 · 历史陈列', 'SULLY · 1 · PAST DISPLAY')")
            .replace("set('#owner', data.room.credit)", """set('#owner', t('展厅照片 · 2019 年 3 月　', 'Gallery · March 2019　') + data.room.credit)
        set('#date', t('馆藏与柜号 · 2025 年 6 月', 'Catalogue and cases · June 2025'))""")
            .replace('<div id="room"><img id="photo" alt="" /></div>',
                     '<div class="gallery"><div id="room"><img id="photo" alt="" /></div></div>')
            .replace('<span id="owner"></span>',
                     '<a id="owner" target="_blank" rel="noopener" href="https://commons.wikimedia.org/?curid='
                     + PHOTOS[number] + '"></a>')
            .replace('<div class="toolbar">', '<small id="date"></small><div class="toolbar">')
            .replace('    </style>', """      #angles { flex-wrap: wrap; }
      .gallery { max-width: 100%; overflow: auto; }
      #owner { color: inherit; }
      #date { display:block; color:#796847; margin:10px 0 6px; }
      .pin { width:23px; height:23px; }
      @media (max-width: 800px) {
        #room {min-width: 620px;}
        #owner { font-size: 11px; }
      }
    </style>"""))
    assert 'id="date"' in page
    if number in DETAILS:
        script = (ROOT / 'campana-detail.js').read_text(encoding='utf-8')
        style = (ROOT / 'campana-detail.css').read_text(encoding='utf-8')
        page = (page.replace('</style>', style + '</style>')
                .replace('<div class="gallery">', '<div class="gallery"><button id="scale"></button>')
                .replace('      function render() {', script + '\n      function render() {')
                .replace('          room.append(b)\n        }', '          room.append(b)\n        }\n        frameGallery()'))
        assert 'id="scale"' in page and 'let detailed' in page and '        frameGallery()' in page
    if number in SECOND_PHOTO:
        # Both photographs use the same pin controls and zoom behaviour.
        start = page.index('        for (const old of room.querySelectorAll')
        end = page.index('        refresh()', page.index('        frameGallery()', start))
        markers = page[start:end]
        switch = (ROOT / 'campana-cases.js').read_text(encoding='utf-8')
        page = page[:start] + '        selectView(current, true)\n' + page[end:]
        page = (page.replace('      function render() {', switch + '\nfunction drawPins() {\n' +
                             markers + '}\n      function render() {')
                .replace('        current = obj', '        selectView(obj)\n        current = obj')
                .replace('<button id="scale">', '<button id="other"></button><button id="scale">')
                .replace('#scale {', '#other, #scale {')
                .replace('</style>', '#other {left:10px;right:auto;}\n</style>'))
    links = (ROOT / 'campana-links.js').read_text(encoding='utf-8')
    page = (page.replace('      render()\n    </script>', links + '\n    </script>')
            .replace("        set('#wing'", "        updateLinks()\n        set('#wing'")
            .replace('<h1></h1>', '<a id="directory" hidden></a><h1></h1>')
            .replace('</aside>', '<p><a id="archive" hidden href="./?room=' + str(ROOM_IDS[number])
                     + '&amp;floor=1&amp;archive=1"></a></p></aside>')
            .replace('</style>', '#directory:not([hidden]) { display:inline-block; margin-bottom:12px; }\n'
                     '#directory, #archive { color:var(--bronze); font-size:13px; }\n</style>'))
    assert 'function enterRoom()' in page and '        updateLinks()' in page
    return page.replace('__PLATES__',payload).encode('utf-8')


def verify(number, path):
    html = path.read_bytes()
    data = json.loads(html.split(START, 1)[1].split(b'</script>', 1)[0])
    photos = {PHOTOS[number]: data['room']['data']}
    if number in SECOND_PHOTO:
        photos[SECOND_PHOTO[number]] = data['alternate']['room']['data']
    for obj in data['items']:
        for pos, plate in enumerate(obj['images'], 1):
            photos[obj['ark']+('-'+str(pos) if pos > 1 else '')] = plate['data']
    assert len(photos) == 1 + (number in SECOND_PHOTO) + sum(CASES[number].values()) + COUNTS[number][1]
    checked = build(number, lambda key: base64.b64decode(photos[key].split(',', 1)[1], validate=True))
    assert render(number, checked) == html
    hits = len(checked['points']) + len(checked.get('alternate', {}).get('points', []))
    print(number, len(checked['items']), 'entries and', hits, 'pins verified')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--room', type=int, choices=CASES, required=True)
    parser.add_argument('--photos', type=Path)
    parser.add_argument('--output', type=Path)
    args = parser.parse_args()
    target = args.output or Path('Louvre-'+str(args.room)+'-study.html')
    if args.photos:
        raw = build(args.room, lambda k: (args.photos / (k+'.jpg')).read_bytes())
        with target.open('xb') as out:
            out.write(render(args.room, raw))
    verify(args.room, target)


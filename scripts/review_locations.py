"""Cross-check the June 2025 ARKs against saved Louvre JSON, outside the visitor site.

Run from the project root after updating reports/Louvre-archive.csv. The input directory
must contain <arkId>.json files, one per requested record. No network requests
are made here. Validation finishes before any previous report is replaced.
"""
from argparse import ArgumentParser
from collections import Counter
import csv
from datetime import date
import json
from pathlib import Path
import re
from tempfile import NamedTemporaryFile

FIELDS = ('ARK', '馆藏号', '法文原题', '时期', '材料与技法', '2025 年位置', '历史柜号',
          '复查结果', '馆方位置原文', '馆方展厅原文', '馆方修订日期', '核对日期',
          '复查条目照片数', '档案参数', '馆方条目', '馆方 JSON', '历史实景检索分类',
          '2025 年首图链接', '首图署名')
NEAR_EAST = {
    '227': '0_58', '227 bis': '0_59', '228': '0_57', '229': '0_56',
    '230': '0_55', '231': '0_61', '232': '0_60', '233': '0_62',
    '234': '0_63', '235': '0_64', '236': '0_54',
}
ROOM_OF = {key: room for room, key in NEAR_EAST.items()}
CASE_PAGES = {
    '227': {'1', '5', '5c', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16'},
    '228': {'1', '2', '3', '4', '5', '6'},
    '229': {'1'},
}


def category(room, number):
    # Photo group pages are search aids. They do not identify a single spot.
    if room not in CASE_PAGES:
        return ''
    base = 'https://commons.wikimedia.org/wiki/Category:'
    case = number if number in CASE_PAGES[room] else number.rstrip('abc')
    if case in CASE_PAGES[room]:
        label = 'display_' if room == '229' else 'display_case_'
        return base + f'Room_{room}_of_the_Louvre,_' + label + case
    return base + 'Near_Eastern_Antiquities_in_the_Louvre_-_Room_' + room


def section(location):
    # Preserve 5a/5b/5c and 8a/8b/8c as separate historical locations.
    match = re.search(r'\bVitrine (\d+[a-z]?)\b', location, re.I)
    if match:
        return match[1]
    if location.endswith('V2 MET'):
        return 'V2 MET'
    return '柜外' if 'Hors vitrine' in location else '仅有厅号'


def collect(folder, rooms, checked):
    reports = {n: [] for n in rooms}
    seen = set()
    with open('reports/Louvre-archive.csv', encoding='utf-8-sig', newline='') as stream:
        for row in csv.DictReader(stream):
            # Both 227 and 227 bis have numeric room number 227. Use the plan ID.
            room = ROOM_OF.get(row['模型图区'])
            if room not in reports:
                continue
            key = row['ARK']
            if not re.fullmatch(r'cl\d{9}', key) or key in seen:
                raise ValueError(f'Invalid or repeated ARK {key}')
            seen.add(key)
            item = json.loads((folder / f'{key}.json').read_bytes())
            if item['arkId'] != key:
                raise ValueError(f'Wrong ARK in {key}.json')
            before, now = row['馆方具体位置'], item['currentLocation']
            if before == now and row['馆方展厅原文'] == item['room']:
                result = '位置原文一致'
            elif now == 'non exposé':
                result = '未展出'
            elif now == before:
                result = '展厅原文有变'
            else:
                result = '位置原文有变'
            number = section(before)
            reports[room].append((
                key, row['馆藏编号'], row['法文题名'], row['时间'], row['材质与技法'], before,
                number, result, now, item['room'], item['modified '], checked,
                len(item['image']), row['档案链接参数'], row['馆方链接'], row['馆方链接'] + '.json',
                category(room, number), row['首图链接'], row['图像署名']))
    counts = json.loads(Path('src/catalog/archiveIndex.json').read_bytes())['counts']
    for room, entries in reports.items():
        if len(entries) != counts[NEAR_EAST[room]]:
            raise ValueError(f'Incomplete archive for {room}')
    return reports


def safe(s):
    return "'" + s if isinstance(s, str) and re.match(r'^[\s]*[=+@-]', s) else s


def write_reports(reports):
    for room, entries in reports.items():
        name = 'reports/Louvre-' + room.replace(' ', '-') + '-audit.csv'
        with NamedTemporaryFile('w', dir='.', encoding='utf-8-sig', newline='', delete=False) as out:
            tmp = Path(out.name)
            writer = csv.writer(out, quoting=csv.QUOTE_ALL)
            writer.writerow(FIELDS)
            for row in sorted(entries, key=lambda r: (r[6], r[0])):
                writer.writerow(map(safe, row))
        tmp.replace(name)
        print(name, len(entries), dict(Counter(r[7] for r in entries)))


def overview(reports, path):
    # Only the historical gallery subset is a candidate for scene matching.
    with open('reports/Louvre-pending.csv', encoding='utf-8-sig', newline='') as src:
        pending = {r['ARK']: r['资料状态'] for r in csv.DictReader(src)}
    data = []
    with open('reports/Louvre-coverage.csv', encoding='utf-8-sig', newline='') as src:
        coverage = {r['模型编号']: r for r in csv.DictReader(src)}
    for room, rows in reports.items():
        zone = NEAR_EAST[room]
        status = Counter(r[7] for r in rows)
        recorded = coverage[zone]
        count = sum(r[0] not in pending for r in rows)
        assert count == int(recorded['同厅已定位到单件']), room
        data.append([room, recorded['名称'], zone, len(rows), recorded['馆图记录数'],
                     recorded['至少一幅本地图'], count, len(rows)-count, status['位置原文一致'],
                     status['未展出'], len(rows)-status['位置原文一致']-status['未展出'],
                     recorded['目录参数'], rows[0][11]])
    with open(path, 'w', encoding='utf-8-sig', newline='') as out:
        writer = csv.writer(out, quoting=csv.QUOTE_ALL)
        writer.writerow(['厅号', '厅名', '模型图区', '历史档案', '历史馆图数', '有本地图的档案',
                         '场景单件', '待核展位', '展位与厅号原文一致', '复查为未展出',
                         '其他变更', '虚拟馆目录参数', '复查日期'])
        writer.writerows(data)
        total = [sum(int(r[i]) for r in data) for i in range(3,11)]
        writer.writerow(['合计','','',*total,'',''])
        print('Overview', total)


if __name__ == '__main__':
    cli = ArgumentParser(description=__doc__)
    cli.add_argument('folder', type=Path)
    cli.add_argument('rooms', nargs='+', choices=NEAR_EAST)
    cli.add_argument('--checked', type=date.fromisoformat, required=True)
    cli.add_argument('--overview', type=Path, help='Only write a gallery summary CSV')
    args = cli.parse_args()
    reports = collect(args.folder, args.rooms, args.checked.isoformat())
    if args.overview:
        overview(reports, args.overview)
    else:
        write_reports(reports)

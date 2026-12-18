"""Compare dated notices for the Sully landing and galleries 600–640, 641–649, 651–659, 660, 662 and 663 with the June 2025 catalogue.
Room 641 includes the historical relief visible in the 2019 photograph.
Pass a directory of Louvre ARK.json or ARK.json.gz responses to verify the later notices.
To update the dated tables from that directory, also pass --write.
"""
import argparse
from collections import Counter
import csv
from datetime import date
import gzip
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
PUBLIC = HERE.parent / 'public'
DETAIL = ['ARK', '范围', '馆藏号', '题名', '2025年6月位置', '复核位置', '修订日',
          '旧图数', '复核图数', '共同图数', '尺寸', '馆方档案', '复核日']
IMAGES = ['ARK', '旧图序', '复核图序', '图片网址', '原署名', '复核署名']
RELIEF = 'cl010009693'


SELECTION = {641: ('1_109', 53, [RELIEF]), 642: ('1_110', 151, []), 643: ('1_111', 241, []),
             644: ('1_112', 100, []), 645: ('1_133', 775, []), 646: ('1_113', 282, []),
             647: ('1_114', 428, []), 648: ('1_115', 410, []), 649: ('1_116', 3, []),
             660: ('1_117', 235, []), 662: ('1_129', 264, []), 663: ('1_130', 634, []),
             600: ('1_166', 1, []), 232197: ('1_167', 4, []),
             601: ('1_71', 20, []), 602: ('1_72', 44, []),
             603: ('1_70', 19, []), 604: ('1_69', 27, []),
             605: ('1_68', 368, []), 606: ('1_66', 35, []),
             607: ('1_67', 37, []), 608: ('1_73', 31, []),
             609: ('1_74', 119, []), 610: ('1_75', 45, []),
             611: ('1_76', 28, []), 612: ('1_77', 31, []),
             613: ('1_78', 30, []),
             614: ('1_80', 189, []), 615: ('1_79', 32, []),
             616: ('1_82', 164, []), 617: ('1_81', 65, []),
             618: ('1_85', 9, []), 619: ('1_83', 63, []),
             620: ('1_84', 111, []),
             621: ('1_86', 1, []), 622: ('1_88', 37, []),
             623: ('1_87', 140, []), 624: ('1_89', 38, []),
             625: ('1_90', 14, []), 626: ('1_91', 25, []),
             627: ('1_92', 117, []), 628: ('1_93', 92, []),
             629: ('1_94', 23, []), 630: ('1_95', 28, []),
             631: ('1_96', 39, []), 632: ('1_97', 33, []),
             633: ('1_100', 75, []), 634: ('1_102', 691, []),
             635: ('1_101', 250, []), 636: ('1_103', 288, []),
             637: ('1_104', 330, []), 638: ('1_105', 22, []),
             639: ('1_108', 61, []), 640: ('1_107', 108, []),
             651: ('1_119', 222, []), 652: ('1_120', 216, []),
             653: ('1_122', 178, []), 654: ('1_121', 169, []),
             655: ('1_123', 228, []), 656: ('1_124', 442, []),
             657: ('1_125', 452, []),
             658: ('1_126', 563, []),
             659: ('1_127', 326, [])}


# Revised primary numbers in 643 to 646 and 663. Check both primary numbers and a
# continuing secondary inventory number in addition to the stable ARK.
# Six former component notices have no photographs or reachable JSON at
# the audit date. Their 2025 data must never masquerade as newer notices.
MYRINA_PARTS = {
    'cl010306009': 'cl010251032', 'cl010306010': 'cl010251032',
    'cl010306054': 'cl010251054', 'cl010306055': 'cl010251054',
    'cl010306056': 'cl010250986', 'cl010306057': 'cl010250986',
}


# Former ARKs of small vessels. Each old inventory number is now a
# secondary number on a surviving record. Do not duplicate the photograph.
KINGDOM_PARTS = {
    'cl010374933': 'cl010018549', 'cl010374934': 'cl010017340',
    'cl010374935': 'cl010017773', 'cl010374936': 'cl010017765',
    'cl010374937': 'cl010018550', 'cl010374996': 'cl010017774',
}

# The five T. references have replacement image sets. A stable ARK is
# evidence for continuity of the notice, not of an identical physical item.
KINGDOM_NUMBERS = {
    'cl010010189': ('N 116', 'E 3026', 'N 116'),
    'cl010010834': ('N 153 B', 'N 150', 'N 153 B'),
    'cl010010877': ('AF 12147', 'E 14365', 'AF 12147'),
    'cl010011200': ('N 153', 'E 3031 + E 3032 + E 3033', 'E 3031'),
    'cl010017334': ('AR 74 ?', 'E 14962 ?', 'T. 280'),
    'cl010017776': ('AR 239 ?', 'E 14973', 'T. 290'),
    'cl010017778': ('A.R. 239 ?', 'E 14972', 'T. 289'),
    'cl010018497': ('AR 74 ?', 'E 14969', 'T. 286'),
    'cl010018498': ('74', 'E 14968 ?', 'T. 285'),
    'cl010022852': ('N 182', 'LP 1644 ?', 'N 182'),
}

# Different letter suffixes distinguish jars previously sharing an inventory
# number. The ARK, title, measurements and one or more plates all agree.
THINITE_NUMBERS = {
    'cl010011051': ('E 883 (?)', 'E 883'),
    'cl010011450': ('N 1074', 'N 1074 B'),
    'cl010013681': ('N 1076', 'N 1076 A'),
    'cl010014703': ('N 1076', 'N 1076 B'),
    'cl010027753': ('N 1149', 'N 1149 A'),
    'cl010028057': ('N 1076', 'N 1076 C'),
    'cl010028389': ('N 1074', 'N 1074 A'),
    'cl010028806': ('N 1076', 'N 1076 D'),
    'cl010375202': ('E 14273 ?', 'E 14273'),
}

RENUMBERED = {
    'cl010270047': ('Cp FR 47', 'Cp FR 49', 'G 153.1'),
    'cl010252445': ('Cp 12298', 'Cp 12293.1', 'Cp 12298'),
    'cl010269681': ('Cp Suppl 215', 'Cp Suppl 547', 'F 268'),
    'cl010273838': ('Cp 3789', 'Cp 3587', 'H 189'),
    'cl010250303': ('NIII 1680', 'NIII 1572', 'A 433'),
    'cl010250438': ('Cp FR 126', 'Cp FR 136', 'E 666'),
    'cl010251332': ('S 7136', 'S 1845.1', 'S 7136'),
    'cl010268238': ('S 3931.bis', 'S 1109', 'E 638 bis'),
    'cl010287234': ('S 7134', 'S 7132', 'S 7134'),
    'cl010261032': ('CA 3363', 'CA 3401', 'A 526'),
    'cl010273830': ('Cp 3616 bis', 'Cp 3620', 'H 18'),
    'cl010260696': ('CA 2990 bis', 'CA 2990', 'CA 2990'),
    'cl010252853': ('Cp FR 147', 'Cp FR 296', 'S 1269'),
    'cl010264375': ('Cp 12437', 'Cp 10522.1', 'Cp 12331'),
    'cl010269536': ('Cp 568', 'Cp 12174', 'F 127 ter'),
    'cl010269994': ('CA 6682 bis', 'CA 6682', 'G 103'),
    'cl010270060': ('Cp 674', 'Cp 10799', 'G 166.A'),
    'cl010270273': ('CC 271', 'CC 298', 'N 2480'),
    'cl010030295': ('N 152', 'E 3028', 'N 152'),
    'cl010032601': ('N 882', 'N 882 5', 'Salt n°771 ?'),
    'cl010012850': ('E 14322', 'E 14322 + E 14323', 'E 14323'),
    'cl010009028': ('N 1147', 'N 1147 A', 'Drovetti n°223'),
    'cl010009291': ('E 7659', 'E 7166', 'E 7659'),
    'cl010253027': ('CA 1626.bis', 'CA 1626', 'S 4104'),
    'cl010268292': ('Cp 10232', 'Cp 10231', 'S 1116'),
    'cl010268341': ('S 4155', 'S 1256', 'E 756'),
    'cl010250986': ('Myrina 39', 'Myrina 1266', 'Myr 174'),
    'cl010250987': ('Myrina 40', 'Myrina 1269', 'Myr 173'),
    'cl010251034': ('Myrina 149', 'Myrina 184', 'Myr 54'),
    'cl010282032': ('Myrina 1732', 'Myrina 138', 'Myr 163'),
    'cl010252628': ('MNC 1640.b', 'MNC 1640.a', 'Bj 576'),
    'cl010255959': ('MND 127', 'MND 0127', 'Bj 140'),
    'cl010255966': ('MND 127', 'MND 0127', 'Bj 141'),
    'cl010008662': ('N 5243', 'E 3037', 'IM 6167'),
    'cl010011792': ('AF 13692', 'E 10830', 'AF 13692'),
    'cl010004067': ('E 25390', 'E 25390 + E 25475', 'E 25475'),
    'cl010008438': ('E 2525 ?', 'E 2525', 'N 3544 A'),
    'cl010010109': ('N 3979', 'N 3979 D', 'AF 1684'),
}


def table(number, name, header, data=None):
    path = HERE / f'{number}-{name}.csv'
    if data is not None:
        with path.open('w', encoding='utf-8-sig', newline='') as file:
            out = csv.writer(file)
            out.writerow(header)
            out.writerows(data)
    with path.open(encoding='utf-8-sig', newline='') as file:
        rows = csv.reader(file)
        assert next(rows) == header
        return list(rows)


def photos(record):
    images = {item['urlImage']: (str(i), item['copyright'])
              for i, item in enumerate(record['image'], 1)}
    assert len(images) == len(record['image'])
    assert all(url.startswith('https://collections.louvre.fr/media/') and credit
               for url, (_, credit) in images.items())
    return images


def response_path(cache, ark):
    path = cache / (ark + '.json')
    return path if path.is_file() else path.with_suffix('.json.gz')


def read_response(cache, ark):
    path = response_path(cache, ark)
    data = path.read_bytes()
    return json.loads(gzip.decompress(data) if path.suffix == '.gz' else data)


def compare(cache=None, update=False, number=641):
    key, total, historical = SELECTION[number]
    assert not update or cache
    with gzip.open(PUBLIC/'archive.json.gz') as file:
        archive = json.load(file)
    room = {w['ark']: archive['places'][w['ref']]['location'] for w in archive['rows']
            if archive['places'][w['ref']]['key'] == key}
    assert len(room) == total and RELIEF not in room
    if not update:
        stored = table(number, 'audit', DETAIL)
        sources = table(number, 'images', IMAGES)
        by_ark = {r[0]: r for r in stored}
        assert len(by_ark) == total + len(historical)
    rows, plates = [], []
    components = {646: MYRINA_PARTS, 635: KINGDOM_PARTS}.get(number, {})
    shard_name = None
    for ark in sorted([*room, *historical]):
        if shard_name != ark[:-3]:
            shard_name = ark[:-3]
            with gzip.open(PUBLIC/'catalog'/(shard_name+'.json.gz')) as file:
                shard = json.load(file)
        old = shard[ark]
        assert old['arkId'] == ark and old['currentLocation'] == room.get(ark, 'non exposé')
        kind = f'{number} 厅' if ark in room else '2019 年厅照'
        if number == 232197:
            kind = '叙利亭一层平台'
        first = photos(old)
        inv = old['objectNumber'][0]['value']
        if ark in components:
            assert not first
            if cache:
                assert not response_path(cache, ark).exists(), 'New record available for ' + ark
                parent = read_response(cache, components[ark])
                assert parent['arkId'] == components[ark]
                assert parent['currentLocation'] == old['currentLocation']
                assert {v['value'] for v in old['objectNumber']} <= {v['value'] for v in parent['objectNumber']}
            title, location, revision, second = old['title'], '独立档案未取得', '', {}
            sizes = ' · '.join(f"{d['type']} {d['displayDimension']}" for d in old['dimension'])
        elif cache:
            new = read_response(cache, ark)
            assert new['arkId'] == ark and new['url'] == old['url']
            latest_inv = new['objectNumber'][0]['value'] if new['objectNumber'] else None
            if ark == 'cl010251753':
                # The revised entry drops the inventory, measurements and
                # photograph. Keep CA 4722 only in the dated inventory.
                assert number == 656 and inv == 'CA 4722' and latest_inv is None
                assert (old['title'], old['collection']) == (new['title'], new['collection'])
                assert old['title'] == 'coupe' and not photos(new) and not new['dimension']
                assert new['currentLocation'] == 'non exposé'
            elif ark in THINITE_NUMBERS:
                assert number == 634 and (inv, latest_inv) == THINITE_NUMBERS[ark]
                assert new['title'] == old['title'] and new['dimension'] == old['dimension']
                assert set(first).intersection(photos(new))
            elif ark in KINGDOM_NUMBERS:
                previous, revised, reference = KINGDOM_NUMBERS[ark]
                assert number == 635 and inv == previous and latest_inv == revised
                assert reference in {item['value'] for item in new['objectNumber']}
                assert old['title'] == new['title'] and old['currentLocation'] == new['currentLocation']
                if reference.startswith('T.'):
                    assert first and photos(new) and first.keys().isdisjoint(photos(new))
                else:
                    assert reference in {item['value'] for item in old['objectNumber']}
                    assert old['dimension'] == new['dimension'] and first.keys() & photos(new).keys()
            elif ark in RENUMBERED:
                previous, revised, common = RENUMBERED[ark]
                assert number in (637, 638, 640, 643, 644, 645, 646, 651, 652, 653, 654, 656, 657, 658, 659, 663) and inv == previous and latest_inv == revised
                for record in (old, new):
                    assert common in {item['value'] for item in record['objectNumber']}
            else:
                assert latest_inv == inv
            title, location, revision = new['title'], new['currentLocation'], new['modified ']
            sizes = ' · '.join(f"{d['type']} {d['displayDimension']}" for d in new['dimension'])
            second = photos(new)
        else:
            row = by_ark[ark]
            title, location, revision, sizes = row[3], row[5], row[6], row[10]
            second = {url: (seq, credit) for key, _, seq, url, _, credit in sources if key == ark and seq}
            assert [seq for seq, _ in second.values()] == [str(i) for i in range(1, len(second)+1)]
        for url in [*second, *(u for u in first if u not in second)]:
            i, credit = first.get(url, ('', ''))
            j, latest = second.get(url, ('', ''))
            assert not j or (latest and url.startswith('https://collections.louvre.fr/media/'))
            plates.append([ark, i, j, url, credit, latest])
        rows.append([ark, kind, inv, title, old['currentLocation'], location, revision,
                     str(len(first)), str(len(second)), str(len(first.keys() & second.keys())),
                     sizes, old['url'], date.today().isoformat() if update else by_ark[ark][-1]])
    if update:
        stored = table(number, 'audit', DETAIL, rows)
        sources = table(number, 'images', IMAGES, plates)
    assert rows == stored and sources == plates
    for kind, count in Counter(r[1] for r in rows).items():
        group = [r for r in rows if r[1] == kind]
        print(kind, count, 'records, same location', sum(r[4] == r[5] for r in group),
              'photos before, after, shared', *(sum(int(r[j]) for r in group) for j in (7, 8, 9)))
    print(len(plates), 'image references checked')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache', nargs='?', type=Path)
    parser.add_argument('--write', action='store_true')
    parser.add_argument('--room', type=int, choices=SELECTION, default=641)
    args = parser.parse_args()
    compare(args.cache, args.write, args.room)


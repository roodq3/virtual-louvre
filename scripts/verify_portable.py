"""Audit the self-contained delivery without reading its entire HTML into RAM."""
from restore_media import media_records, packed_views
from hashlib import sha256
import csv
import gzip
import json
import re
from pathlib import Path


def check_embedded():
    expected = {
        '/' + f.relative_to('public').as_posix(): f
        for f in Path('public').rglob('*')
        if f.is_file() and f.name.endswith(('.jpg', '.svg', '.png', '.json.gz'))
    }
    packed = packed_views(Path('public'))
    for key in packed:
        expected.setdefault(key, None)
    count = len(expected)
    with Path('Louvre.html').open('rb') as stream:
        for key, data in media_records(stream):
            file = expected.pop(key)
            if key in packed and sha256(data).hexdigest() != packed[key]:
                raise ValueError(f'Wrong studio photo {key}')
            if file is not None and data != file.read_bytes():
                raise ValueError(f'Wrong payload for {file}')
    if expected:
        raise ValueError(f'Missing {len(expected)} files, starting with {next(iter(expected))}')
    print(f'{count} embedded assets verified byte for byte')


def read_register(name):
    with open(name, encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def check_cases():
    photos = json.loads(Path('src/catalog/caseImages.json').read_text(encoding='utf-8'))
    rows = read_register('reports/Louvre-cases.csv')
    previous = ''
    complete = None
    for row in sorted(rows, key=lambda entry: entry['ARK']):
        key = row['ARK']
        shard = key[:-3]
        if previous != shard:
            with gzip.open('public/catalog/' + shard + '.json.gz') as f:
                complete = json.load(f)
            previous = shard
        _, _, *index = photos.pop(key)
        photo = complete[key]['image'][index[0] if index else 0]
        if photo['urlImage'] != row['馆方原图'] or photo['copyright'].strip() != row['署名'].strip():
            raise ValueError('Mismatched photo or credit for ' + key)
    if photos:
        raise ValueError('Incomplete cabinet register')
    print(f'{len(rows)} cabinet credits and sources matched to full catalogue')


# These markers belong in the evidence files and the maintenance page.
# Check visitor text only. Historical location fields use their original wording.
# Ma 2184 describes the tilt of the hips (偏移的髋部), not an offset to a gallery coordinate.
INTERNAL = re.compile(
    r'误差|开发|偏差|测距|校准|待核对|建模|坐标|偏移(?!的髋部)|估位|'
    r'estimated position|reconstruction error|developer notes|calibration|coordinates',
    re.IGNORECASE,
)


def index_rooms():
    result = {}
    with open('reports/Louvre-archive.csv', encoding='utf-8-sig', newline='') as stream:
        for record in csv.DictReader(stream):
            key = record['模型图区'].lstrip(chr(39))
            if key:
                result.setdefault(key, set()).add(record['ARK'])
    return result


def check_room(room, zone, room_index):
    rows = read_register(f'reports/Louvre-{room}.csv')
    sources = room_index[zone]
    if len(rows) != len(sources) or {r['ARK'] for r in rows} != sources:
        raise ValueError(f'Incomplete or duplicate records in {room}')
    for row in rows:
        text_only = (room == 635 and row['ARK'] in {'cl010374933','cl010374934','cl010374935','cl010374936','cl010374937','cl010374996'}) or (room == 630 and row['ARK'] in {'cl010100710', 'cl010100711', 'cl010100712', 'cl010103615', 'cl010115562', 'cl010115563'}) or (room == 623 and row['ARK'] in {'cl010102820','cl010113084'}) or (room == 622 and row['ARK'] == 'cl010420504') or (room == 620 and row['ARK'] in ['cl010101106', 'cl010101112', 'cl010110092', 'cl010113534']) or (room == 605 and row['ARK'] in {'cl010099302', 'cl010117875', 'cl010099301', 'cl010107024', 'cl010117862', 'cl010117468', 'cl010117867', 'cl010117866'}) or (room, row['ARK']) in {(710, 'cl010103561'), (164, 'cl010212234'),
                                         (663, 'cl010256065'), (663, 'cl010292283')} or (
            room == 646 and row['ARK'] in {'cl010306009', 'cl010306010', 'cl010306054',
                                               'cl010306055', 'cl010306056', 'cl010306057'})
        count = int(row['离线图片数'])
        valid = (row['本地图像来源'] == row['图片署名'] == '无馆图' and count == 0
                 if text_only else count > 0 and len(row['本地图像来源'].split(' | ')) == count)
        if not all(row.values()) or not valid:
            raise ValueError(f'Incomplete {room} record ' + row['ARK'])
        for field in ('中文导读或题材背景', '英文导读或题材背景'):
            if INTERNAL.search(row[field]):
                raise ValueError(f'Check visitor text in {field}, {room}, {row["ARK"]}')
    local = sum(int(row['离线图片数']) > 0 for row in rows)
    print(f'{len(rows)} bilingual room {room} records, {local} with local images')



def check_lower_evidence():
    """Join each photographic pin to the actual displayed room, independently of its historical room."""
    def index(name):
        return json.loads(Path('src/rooms/lower', 'lower' + name + '.json').read_text(encoding='utf-8'))

    art = {w['ark']: w for w in index('Art')}
    photos, views = index('Photos'), index('Views')
    rows = read_register('reports/Louvre-Denon-B1-review.csv')
    keys = {r['ARK'] for r in rows}
    if len(rows) != len(keys) or keys != set(index('Notes')) or not art.keys() <= keys:
        raise ValueError('The lower gallery review no longer matches the bilingual collection')
    same = 0
    for row in rows:
        ark = row['ARK']
        work = art.get(ark)
        if bool(work) != (row['照片比对'] == '照片可定位'):
            raise ValueError('Inconsistent photographic match for ' + ark)
        if not work:
            continue
        same += work['n'] == row['厅号']
        pin = [work['id'], float(row['横向百分比']), float(row['纵向百分比'])]
        room = '292042' if work['n'] == '186' else work['n']
        if not any(p[3] == row['现场照片链接'] and pin in p[4] for p in photos[room]):
            raise ValueError('Missing or moved pin on the source photograph for ' + ark)

    grouped = {}
    packed = packed_views(Path("public"))
    images = read_register('reports/Louvre-Denon-B1-images.csv')
    for image in images:
        grouped.setdefault(image['ARK'], []).append(image)
    if set(grouped) != keys - {'cl010212234'}:
        raise ValueError('Unexpected gaps in the lower gallery image register')
    for ark, group in grouped.items():
        work = art.get(ark)
        plates = [work, *views.get(ark, [])]
        if len(group) != len(plates) or len(group) != len({v['馆方原图'] for v in group}):
            raise ValueError('Missing or duplicate views of ' + ark)
        for i, (record, plate) in enumerate(zip(group, plates)):
            if plate and (record['馆方原图'] != plate['source'] or record['署名'] != plate['credit']):
                raise ValueError('Photograph or credit mismatch for ' + ark)
            if i:
                path = 'views/' + plate['file']
            else:
                path = 'art/' + str(work['id']) if work else 'objects/' + ark
            digest = packed.get('/' + path + '.jpg') or sha256(Path('public', path + '.jpg').read_bytes()).hexdigest()
            if digest != record['SHA-256']:
                raise ValueError('Unmatched local photograph ' + path)
    print(f'{len(art)} photographic pins, {same} in the historical room, {len(images)} verified images')


if __name__ == '__main__':
    check_embedded()
    check_cases()
    check_lower_evidence()
    room_index = index_rooms()
    for number, index in [(185,29),(187,30),(170,15), (169,40), (171,16), (186,28), ('186-Islam',27), (160,32), (162,34), (167,38), (163,31), (164,35), (165,37), (166,36), (168,39), (172,14)]:
        check_room(number, f'-1_{index}', room_index)
    check_room(700, '1_134', room_index)
    check_room(702, '1_136', room_index)
    check_room(701, '1_135', room_index)
    check_room(703, '1_132', room_index)
    check_room(704, '1_131', room_index)
    check_room(706, '1_137', room_index)
    check_room(705, '1_98', room_index)
    check_room(347, '0_9', room_index)
    # Case study 334 covers only the audited portion of the historical room.
    subset = {r['ARK'] for r in read_register('research/334-audit.csv')}
    subset |= {r['ARK'] for r in read_register('research/334-9-audit.csv')}
    subset |= {r['ARK'] for r in read_register('research/334-7-audit.csv')}
    if len(subset) != 206 or not subset <= room_index['0_48']:
        raise ValueError('Unexpected 334 selection')
    check_room(334, '0_48', {'0_48': subset})
    check_room(335,'0_49',room_index)
    check_room(325,'0_40',room_index)
    check_room(663, '1_130', room_index)
    check_room(662, '1_129', room_index)
    check_room(660,'1_117',room_index)
    check_room(649,'1_116',room_index)
    check_room(648,'1_115',room_index)
    check_room(647,'1_114',room_index)
    check_room(646,'1_113',room_index)
    check_room(645,'1_133',room_index)
    check_room(644,'1_112',room_index)
    check_room(643,'1_111',room_index)
    check_room(642,'1_110',room_index)
    check_room(641,'1_109',room_index)
    check_room(640,'1_107',room_index)
    check_room(639,'1_108',room_index)
    check_room(638,'1_105',room_index)
    check_room(637,'1_104',room_index)
    check_room(636,'1_103',room_index)
    check_room(635,'1_101',room_index)
    check_room(634,'1_102',room_index)
    check_room(633,'1_100',room_index)
    check_room(632,'1_97',room_index)
    check_room(631,'1_96',room_index)
    check_room(630,'1_95',room_index)
    check_room(629,'1_94',room_index)
    check_room(628,'1_93',room_index)
    check_room(627,'1_92',room_index)
    check_room(626,'1_91',room_index)
    check_room(625,'1_90',room_index)
    check_room(624,'1_89',room_index)
    check_room(623,'1_87',room_index)
    check_room(622,'1_88',room_index)
    check_room(621,'1_86',room_index)
    check_room(619,'1_83',room_index)
    check_room(620,'1_84',room_index)
    check_room(618,'1_85',room_index)
    check_room(617,'1_81',room_index)
    check_room(616,'1_82',room_index)
    check_room(615,'1_79',room_index)
    check_room(614,'1_80',room_index)
    check_room(613,'1_78',room_index)
    check_room(612,'1_77',room_index)
    check_room(611,'1_76',room_index)
    check_room(610,'1_75',room_index)
    check_room(609,'1_74',room_index)
    check_room(601,'1_71',room_index)
    check_room(602,'1_72',room_index)
    check_room(603,'1_70',room_index)
    check_room(604,'1_69',room_index)
    check_room(605,'1_68',room_index)
    check_room(606,'1_66',room_index)
    check_room(608,'1_73',room_index)
    check_room(607,'1_67',room_index)
    check_room(600,'1_166',room_index)
    check_room('Sully','1_167',room_index)
    check_room('Midi','1_106',room_index)
    check_room(327,'0_37',room_index)
    check_room(328,'0_42',room_index)
    check_room(333,'0_47',room_index)
    check_room(336,'0_50',room_index)
    check_room(337,'0_46',room_index)
    check_room(338,'-1_13',room_index)
    check_room(345, '0_8', room_index)
    check_room(344, '0_1', room_index)
    check_room(339, '0_2', room_index)
    check_room(340, '0_3', room_index)
    check_room(341, '0_4', room_index)
    check_room(342, '0_5', room_index)
    check_room(343, '0_6', room_index)
    check_room(346, '0_7', room_index)
    check_room(348, '0_10', room_index)
    check_room(400, '0_117', room_index)
    check_room(401, '0_116', room_index)
    check_room(402, '0_118', room_index)
    check_room(403, '0_115', room_index)
    check_room(405, '0_29', room_index)
    check_room(407, '0_13', room_index)
    check_room(408, '0_11', room_index)
    check_room('Daru-0', '0_23', room_index)
    check_room('Mollien-0', '0_114', room_index)
    check_room(708, '1_139', room_index)
    check_room(707, '1_138', room_index)
    check_room(711, '1_142', room_index)
    check_room(712, '1_141', room_index)
    check_room(713, '1_144', room_index)
    check_room(714, '1_145', room_index)
    check_room(715, '1_146', room_index)
    check_room(661,'1_128', room_index)
    check_room(709,'1_143', room_index)
    check_room(710,'1_140', room_index)
    check_room(716,'1_147', room_index)
    check_room(231, '0_61', room_index)
    check_room(232, '0_60', room_index)
    check_room(233, '0_62', room_index)
    check_room(234, '0_63', room_index)
    check_room(235, '0_64', room_index)
    check_room(236, '0_54', room_index)
    check_room(230, '0_55', room_index)
    check_room(229, '0_56', room_index)
    check_room(227, '0_58', room_index)
    check_room(228, '0_57', room_index)
    check_room('227-bis', '0_59', room_index)

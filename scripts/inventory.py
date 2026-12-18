"""Census and searchable internal CSV for the June 2025 Louvre-ARK snapshot.
python scripts/inventory.py louvre_data.jsonl
The report and CSV are independent of the visitor application.
"""
import csv
import io
import sys
import json
from collections import Counter
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import gzip
import hashlib
from contextlib import contextmanager
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
INVENTORY = 'Louvre-inventory.zip'
RECIPE = 'inventory-restore.json'
SHEET = 'reports/Louvre-inventory.csv'

def cell(value):
    text = ' '.join(str(value or '').split())
    return "'" + text if text.startswith(('=', '+', '-', '@')) else text


def location_type(j):
    if j['room']:
        return '有展厅字段'
    return '未展出' if j['currentLocation'].strip() == 'non exposé' else '其他位置'


def inventory_row(j, kind):
    ark, dept, room, loc = j['arkId'], j['collection'], j['room'], j['currentLocation']
    media = j['image']
    first = media[0] if media else {}
    inv = ' / '.join(v.get('value','') for v in j['objectNumber'])
    title = j['title'] or j['titleComplement'] or next((v.get('value') for v in j['denominationTitle'] if v.get('value')), '')
    authors = ' / '.join(dict.fromkeys(v['label'] for v in j['creator']
        if v.get('label') and v.get('attributionLevel') == 'Attribution actuelle'))
    dims = ' · '.join(v.get('type','')+' '+v.get('displayDimension','') for v in j['dimension'])
    return ([cell(s) for s in (ark,inv,title,dept,authors,j['displayDateCreated'],
        j['materialsAndTechniques'],dims,kind,room,loc,j['description'])]+[len(media)]+
        [cell(s) for s in (first.get('urlImage'),first.get('copyright'),j['modified '],j['url'])])


@contextmanager
def sheet_writer(temp):
    with ZipFile(temp, 'w', compression=ZIP_DEFLATED, compresslevel=4) as z, \
         z.open(SHEET, 'w') as fp, \
         io.TextIOWrapper(fp, encoding='utf-8-sig', newline='') as text:
        writer = csv.writer(text, quoting=csv.QUOTE_ALL)
        writer.writerow(['ARK','馆藏编号','题名或品类','部门','作者或当前归属','创作年代','材质与技法',
                         '尺寸原文','位置类别','展厅原文','具体位置原文','说明原文','图片记录数','首图链接',
                         '首图署名','档案修订日期','馆方永久链接'])
        yield writer


def from_catalog(root, output):
    # Match the order of the original JSONL. Each gzip member preserves
    # the original insertion order, and shard keys are zero-padded.
    from restore_media import catalog_manifest
    shards = catalog_manifest(root)
    if not shards:
        raise ValueError('No catalogue shards')
    with sheet_writer(output) as writer:
        for key, digest in sorted(shards.items()):
            data = (root / 'public' / key[1:]).read_bytes()
            if hashlib.sha256(data).hexdigest() != digest:
                raise ValueError(f'Catalogue checksum mismatch: {key}')
            with gzip.open(io.BytesIO(data)) as stream:
                items = json.load(stream)
            for ark, record in items.items():
                if ark != record['arkId']:
                    raise ValueError(f'Inconsistent record: {ark}')
                writer.writerow(inventory_row(record, location_type(record)))


def fingerprint(path):
    # CSV contents are independent of the user's zlib version.
    digest = hashlib.sha256()
    rows = -1
    with ZipFile(path) as archive:
        if archive.namelist() != [SHEET]:
            raise ValueError('Unexpected inventory members')
        with archive.open(SHEET) as src:
            while block := src.read(1 << 20):
                digest.update(block)
                rows += block.count(b'\n')
    return dict(csvSha256=digest.hexdigest(), rows=rows)


def inventory_recipe(root):
    original = fingerprint(root / INVENTORY)
    if original['rows'] != 250769:
        raise ValueError('Incomplete Louvre inventory')
    with io.BytesIO() as rebuilt:
        from_catalog(root, rebuilt)
        if fingerprint(rebuilt) != original:
            raise ValueError('Inventory differs from catalogue')
    return original


def restore_inventory(root):
    recipe = root / RECIPE
    if not recipe.is_file():
        return
    expected = json.loads(recipe.read_bytes())
    output = root / INVENTORY
    if output.exists():
        if fingerprint(output) != expected:
            raise FileExistsError(f'Existing inventory differs: {output}')
        return
    with TemporaryDirectory(dir=root) as tmp:
        staged = Path(tmp) / INVENTORY
        from_catalog(root, staged)
        if fingerprint(staged) != expected:
            raise ValueError('Inventory checksum mismatch')
        if output.exists():
            raise FileExistsError(output)
        staged.rename(output)
    print(f"Restored {expected['rows']} inventory rows")


def census(path):
    from archive import lines
    output = ROOT / INVENTORY
    temp = output.with_suffix('.tmp')
    cols = Counter()
    roomcols = Counter()
    depts = Counter()
    rooms = Counter()
    states = Counter()
    images = Counter()
    examples = {}
    fields = set()
    seen = set()
    with sheet_writer(temp) as writer:
        for raw in lines(path):
            if not raw.strip():
                continue
            j = json.loads(raw)
            ark, dept, room = j['arkId'], j['collection'], j['room']
            if ark in seen:
                raise ValueError(ark)
            seen.add(ark)
            fields.update(j)
            present = [k for k,v in j.items() if isinstance(v,bool) or
                       (v.strip() if isinstance(v,str) else v)]
            cols.update(present)
            depts[dept] += 1
            kind = location_type(j)
            states[kind] += 1
            if room:
                roomcols.update(present)
                rooms[dept] += 1
            media = j['image']
            images['records'] += len(media)
            images['linked'] += any(v.get('urlImage') for v in media)
            images['multiple'] += len(media)>1
            images['inRoom'] += len(media) if room else 0
            if ark in ['cl010062370','cl010060658','cl010001170','cl010066293'] or (kind == '未展出' and
                'noton' not in examples and j['title'] and media):
                examples['noton' if kind == '未展出' else ark] = j
            writer.writerow(inventory_row(j, kind))
    assert len(seen) == 250769 and len(fields)==44 and cols['room']==31152
    temp.replace(output)
    return dict(narks=len(seen),counts=cols,byroom=roomcols,fields=sorted(fields),images=images,
                states=states,collect=depts,roomdept=rooms,examples=examples)

if __name__ == '__main__':
    stats = census(Path(sys.argv[1]))
    print(stats['states'],stats['images'])
    from inventory_report import report
    report(stats)

"""Build a checked source package paired with the same edition of Louvre.html."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
import argparse
import json
from restore_media import ROOT, RESEARCH_MEDIA, manifest, catalog_manifest, sha, INDEX_RECIPE, INDEX_KEYS
from inventory import INVENTORY, RECIPE, inventory_recipe
from verify_portable import check_embedded
import os


def sources():
    shared = catalog_manifest(ROOT)
    for f in ('.gitignore', 'README.md', 'SOURCES.md', 'index.html', 'package.json',
              'vite.config.mjs', 'package-lock.json', 'Louvre-inventory.zip', 'Louvre-fields.xlsx',
              'Louvre-comparison.pdf', 'Louvre-reader.html'):
        yield Path(f)
    for pattern in ('reports/Louvre-*.csv', 'Louvre-*.jpg'):
        yield from sorted(Path('.').glob(pattern))
    for folder in ('src', 'scripts', 'tests', 'public', 'research', 'resources', 'docs', 'github-public'):
        for f in sorted(Path(folder).rglob('*')):
            if not f.is_file() or '__pycache__' in f.parts:
                continue
            if folder == 'public' and f.suffix in {'.jpg', '.png'}:
                continue
            key = '/' + f.relative_to(folder).as_posix()
            if folder == 'public' and key in shared:
                if sha(f.read_bytes()) != shared.pop(key):
                    raise ValueError(f'Unexpected catalogue contents {key}')
                continue
            yield f
    if shared:
        raise ValueError(f'Missing {len(shared)} catalogue shards')


def separate_proof(p):
    # Only independent documentary outputs can be omitted. Research
    # figures, CSVs, textures, per-work images and the reader never match.
    return p.parent == Path('.') and (p.match('Louvre-*.jpg') or p.name == 'Louvre-comparison.pdf')


def shared_research(files, hashes):
    images = {digest: key for key, digest in sorted(hashes.items())}
    result = {}
    for path in files:
        if path.parts[0] == 'research' and path.suffix in ('.jpg', '.png'):
            key = images.get(sha(path.read_bytes()))
            if key:
                result[path.as_posix()] = key
    return result


def write_bundle(bundle, hashes, lean=False):
    instruction = ('请搭配同版 Louvre.html 使用。解压后在源码目录运行 '
                   'python scripts/restore_media.py ../Louvre.html 恢复图片和馆藏数据，'
                   '再执行 npm ci 和 npm run dev。可将 ../Louvre.html 换成离线文件路径。维护页可用 npm run maintenance 单独生成。\n')
    files = {p: (p.stat().st_mtime_ns, p.stat().st_size) for p in sources()}
    proofs = {p.name: sha(p.read_bytes()) for p in files if lean and separate_proof(p)}
    copies = shared_research(files, hashes) if lean else {}
    if lean:
        recipe = inventory_recipe(ROOT)
        indexes = {key: sha(Path('public' + key).read_bytes()) for key in INDEX_KEYS}
        for key in indexes:
            del files[Path('public' + key)]
        instruction += ('恢复命令也会从离线导览提取两份检索索引，并对照 catalog-indexes.json 核验内容。\n')
        instruction += ('研究照片中与导览原图完全相同的文件列在 research-media.json，'
                        '恢复命令会自动核对并写入研究目录。\n')
        instruction += ('同一命令也会从馆藏分片重建 Louvre-inventory.zip，'
                        '并按 inventory-restore.json 核验完整清单行数与 SHA-256。\n')
        instruction += ('精简源码包将说明文档的截图和对照册单独存放。可选附件的文件名与校验值见 '
                        'illustrations-sha256.json。恢复导览不需要这些附件。\n')
    with ZipFile(bundle, 'w', compression=ZIP_DEFLATED, compresslevel=8) as out:
        out.writestr('RESTORE.txt', instruction)
        out.writestr('media-sha256.json', json.dumps(hashes, indent=1))
        if lean:
            out.writestr('illustrations-sha256.json', json.dumps(proofs, indent=1))
            out.writestr(RECIPE, json.dumps(recipe, indent=1))
            out.writestr(INDEX_RECIPE, json.dumps(indexes, indent=1))
            out.writestr(RESEARCH_MEDIA, json.dumps(copies, indent=1))
        for p in files:
            if str(p) in proofs or p.as_posix() in copies or (lean and str(p) == INVENTORY):
                continue
            if p.suffix in {'.jpg', '.png', '.pdf', '.xlsx', '.zip', '.gz'}:
                out.write(p, compress_type=ZIP_STORED)
            else:
                out.write(p)
    expected = {str(p) for p in files} - proofs.keys()
    expected.update(('RESTORE.txt', 'media-sha256.json'))
    if lean:
        expected.remove(INVENTORY)
        expected.add(RECIPE)
        expected.add(INDEX_RECIPE)
        expected.add('illustrations-sha256.json')
        expected.add(RESEARCH_MEDIA)
        expected.difference_update(str(Path(p)) for p in copies)
    with ZipFile(bundle) as z:
        names = z.namelist()
        if set(names) != expected or len(names) != len(expected) or z.testzip() is not None:
            raise ValueError('ZIP integrity check failed')
        if lean and json.loads(z.read('illustrations-sha256.json')) != proofs:
            raise ValueError('Illustrations manifest mismatch')
        if lean and json.loads(z.read(RECIPE)) != recipe:
            raise ValueError('Inventory manifest mismatch')
        if lean and json.loads(z.read(INDEX_RECIPE)) != indexes:
            raise ValueError('Catalogue index manifest mismatch')
        if lean and json.loads(z.read(RESEARCH_MEDIA)) != copies:
            raise ValueError('Research media manifest mismatch')
    for p, stamp in files.items():
        if stamp != (p.stat().st_mtime_ns, p.stat().st_size):
            raise RuntimeError(f'Source changed during packaging: {p}')
    print(f'Checked {len(names)} files, {len(hashes)} shared media, {len(proofs)} separate illustrations')


def package(lean=False):
    os.chdir(ROOT)
    check_embedded()
    hashes = manifest(ROOT / 'public')
    with TemporaryDirectory(dir=ROOT) as tmp:
        bundle = Path(tmp) / 'Louvre-source.zip'
        write_bundle(bundle, hashes, lean)
        (ROOT / 'media-sha256.json').write_text(json.dumps(hashes, indent=1), encoding='utf-8')
        bundle.replace(ROOT / bundle.name)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--lean', action='store_true',
                        help='Separate documentation images and regenerate the inventory during restore')
    package(parser.parse_args().lean)

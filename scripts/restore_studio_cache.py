"""Repopulate verified duplicate museum images after a Linux studio cache reset.

A project unpacked from Louvre-source.zip uses restore_media.py instead.
The offline tour never uses this cache.
"""
from pathlib import Path
import json
import os
import re
from tempfile import TemporaryDirectory
from restore_media import ROOT, media_records, sha, catalog_manifest


def refill_catalog(root, cache):
    """Recover only missing symlink targets, from one pass over the offline guide."""
    missing = {}
    for key, digest in catalog_manifest(root).items():
        name = key.split('/')[-1]
        path = root / 'public' / 'catalog' / name
        target = cache / ('catalog-' + name)
        if not path.is_symlink() or os.readlink(path) != str(target):
            continue
        if target.is_symlink():
            raise ValueError('Nested shard links are unsupported')
        if not target.exists():
            missing[key] = target, digest
        elif sha(target.read_bytes()) != digest:
            raise ValueError(f'Changed archive shard {name}')
    if not missing:
        return 0
    with TemporaryDirectory(dir=cache) as tmp, (root / 'Louvre.html').open('rb') as stream:
        pending = set(missing)
        for key, raw in media_records(stream, pending):
            target, digest = missing[key]
            if sha(raw) != digest:
                raise ValueError(f'Mismatched source edition for {key}')
            (Path(tmp) / target.name).write_bytes(raw)
            pending.remove(key)
            if not pending:
                break
        if pending:
            raise ValueError(f'Incomplete tour, missing {len(pending)} catalogue shards')
        for target, _ in missing.values():
            os.link(Path(tmp) / target.name, target)
    return len(missing)


def refill(root=ROOT, cache=Path('/dev/shm/louvre-studio-views')):
    links = {}
    for group in ('views', 'objects', 'art', 'rooms'):
        for path in (root / 'public' / group).glob('*.jpg'):
            # Older studio caches use the original filename for secondary views.
            target = cache / (path.name if group == 'views' else group + '-' + path.name)
            if not path.is_symlink() or os.readlink(path) != str(target):
                continue
            if not re.fullmatch(r'[A-Za-z0-9_-]+\.jpg', path.name):
                raise ValueError(f'Unexpected file name {path.name}')
            links[f'/{group}/{path.name}'] = target
    if not links:
        return 0
    if len(set(links.values())) != len(links):
        raise ValueError('Two image paths share a cache name')
    cache.mkdir(mode=0o700, exist_ok=True)
    if cache.is_symlink() or cache.resolve() != cache or cache.stat().st_uid != os.getuid() or cache.stat().st_mode & 0o077:
        raise ValueError('Cache must be a private directory of the current user')
    refill_catalog(root, cache)
    hashes = json.loads((root / 'media-sha256.json').read_text())
    missing = {}
    for name, target in links.items():
        if target.is_symlink():
            raise ValueError('Nested links are unsupported')
        if target.exists():
            if sha(target.read_bytes()) != hashes[name]:
                raise ValueError(f'Changed cache file {name}')
        else:
            missing[name] = target
    if not missing:
        return 0
    with TemporaryDirectory(dir=cache) as tmp, (root / 'Louvre.html').open('rb') as stream:
        pending = set(missing)
        for name, data in media_records(stream, pending):
            if sha(data) != hashes[name]:
                raise ValueError(f'Image mismatch {name}')
            (Path(tmp) / missing[name].name).write_bytes(data)
            pending.remove(name)
            if not pending:
                break
        if pending:
            raise ValueError(f'Incomplete tour, missing {len(pending)} images')
        for target in missing.values():
            os.link(Path(tmp) / target.name, target)
    return len(missing)


if __name__ == '__main__':
    print('Restored', refill(), 'cached images')

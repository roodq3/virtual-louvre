"""Restore pictures and catalogue shards from the matching self-contained Louvre.html. Python 3.9+."""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
RESEARCH_MEDIA = 'research-media.json'
INDEX_RECIPE = 'catalog-indexes.json'
INDEX_KEYS = ('/archive.json.gz', '/catalog/search.json.gz')
PREFIX = b'<script type="application/octet-stream" data-resource='


# NumPy accelerates full museum exports. Small, dependency-free restores
# work with exactly the same format using only Python's standard library.
try:
    import numpy as np
except ImportError:
    np = None

DIGITS = bytes(c for c in range(128) if c not in (0, 10, 13, 60))
TABLE = bytes(DIGITS.find(bytes([c])) % 256 for c in range(256))


def unpack(payload, length):
    if len(payload) != 7 * ((length + 5) // 6):
        raise ValueError('Invalid encoded length')
    buf = payload.translate(TABLE)
    if b'\xff' in buf:
        raise ValueError('Invalid encoded digit')
    if np is not None and len(buf) > 1024:
        # Process the seven columns in parallel across all groups.
        data = np.frombuffer(buf, dtype=np.uint8).reshape(-1, 7)
        out = np.empty((len(data), 6), dtype=np.uint8)
        for start in range(0, len(data), 131072):
            part = data[start:start+131072]
            v = part[:, 0].astype(np.uint64)
            for i in range(1, 7):
                v *= 124
                v += part[:, i]
            if v.max() >= 1 << 48:
                raise ValueError('Invalid encoded value')
            out[start:start+len(part)] = v.astype('>u8').view(np.uint8).reshape(-1, 8)[:, 2:]
        return out.tobytes()[:length]
    out = bytearray()
    for i in range(0, len(buf), 7):
        value = 0
        for digit in buf[i:i+7]:
            value = value * 124 + digit
        out.extend(value.to_bytes(6, 'big'))
    return bytes(out[:length])


def unquote(payload, length):
    if not length <= len(payload) <= 2 * length:
        raise ValueError('Invalid encoded size')
    # Reject reserved bytes before processing escapes. The number of
    # markers must equal the excess length, even in a damaged record.
    quoted = (127, 0, 10, 13, 60, 129, 141, 143, 144, 157)
    if payload.count(127) != len(payload) - length or any(b in payload for b in quoted[1:]):
        raise ValueError('Invalid escaped byte')
    if np is not None and len(payload) > 16384:
        raw = np.frombuffer(payload, dtype=np.uint8)
        markers = np.flatnonzero(raw == 127)
        if len(markers) == 0:
            return payload
        if markers[-1] + 1 >= len(raw):
            raise ValueError('Truncated escape')
        codes = raw[markers+1] - 48
        if codes.max() >= len(quoted):
            raise ValueError('Invalid escape')
        restored = raw[raw != 127]
        restored[markers - np.arange(len(markers))] = np.take(np.asarray(quoted, dtype=np.uint8), codes)
        return restored.tobytes()
    # Restore the marker last to avoid decoding a literal marker twice.
    for i in reversed(range(len(quoted))):
        payload = payload.replace(bytes([127, 48+i]), bytes([quoted[i]]))
    if len(payload) != length:
        raise ValueError('Invalid decoded size')
    return payload


SYMBOLS = bytes(c for c in range(256) if c not in (127, 0, 10, 13, 60, 129, 141, 143, 144, 157))
RADIX = bytes(SYMBOLS.find(bytes([c])) % 256 for c in range(256))


def unradix(payload, length):
    """Decode a single base-246 image without loading any other media."""
    if length < 0 or not 3 + length <= len(payload) <= 3 + length + (length + 99) // 100:
        raise ValueError('Invalid radix size')
    digits = payload.translate(RADIX)
    state = (digits[0] * 246 + digits[1]) * 246 + digits[2]
    if b'\xff' in digits or not 32768 <= state < 32768 * 246:
        raise ValueError('Invalid radix input')
    result = bytearray(length)
    pos = 3
    try:
        for i in range(length):
            while state < 32768 * 256:
                state = state * 246 + digits[pos]
                pos += 1
            result[i] = state & 255
            state >>= 8
    except IndexError as error:
        raise ValueError('Incomplete radix input') from error
    if state != 32768 or pos != len(payload):
        raise ValueError('Invalid radix end')
    return bytes(result)


def decode_resource(line):
    """Accept both compact and legacy base64 records, without executing HTML."""
    head, tail = line[len(PREFIX):].split(b'>', 1)
    raw, compact, size = head.partition(b' data-length=')
    raw, dense, count = raw.partition(b' data-raw=')
    raw, radix, length = raw.partition(b' data-radix=')
    payload, end, suffix = tail.partition(b'<')
    if not end or suffix.strip() != b'/script>':
        raise ValueError('Truncated media record')
    if radix:
        payload = unradix(payload, int(json.loads(length)))
    elif dense:
        payload = unquote(payload, int(json.loads(count)))
    elif compact:
        payload = unpack(payload, int(json.loads(size)))
    else:
        payload = base64.b64decode(payload, validate=True)
    return json.loads(raw), payload


def media_records(stream, names=None):
    """Read one resource at a time. Resolve copies from the same file only.

    Remember offsets, not the decoded photographs. A partial restore may
    request only a copy, long after its original was skipped.
    """
    seen, offsets = set(), {}
    position = stream.tell()
    for line in stream:
        start = position
        position += len(line)
        if not line.startswith(PREFIX):
            continue
        end = line.index(b'>', len(PREFIX))
        head = line[len(PREFIX):end]
        raw, shared, reference = head.partition(b' data-copy=')
        name = json.loads(raw.partition(b' data-length=')[0].partition(b' data-raw=')[0].partition(b' data-radix=')[0])
        if not isinstance(name, str) or name in seen:
            raise ValueError(f'Duplicate or invalid resource name {name}')
        seen.add(name)
        if shared:
            source = json.loads(reference)
            if (not isinstance(source, str) or source not in offsets
                    or line[end:].rstrip(b'\r\n') != b'></script>'):
                raise ValueError(f'Invalid image reference {name}')
            offsets[name] = offsets[source]
        else:
            offsets[name] = start
        if names is not None and name not in names:
            continue
        if shared:
            stream.seek(offsets[name])
            line = stream.readline()
            stream.seek(position)
        _, data = decode_resource(line)
        yield name, data


def sha(data):
    return hashlib.sha256(data).hexdigest()


def packed_views(directory):
    index = ROOT / '.progress' / 'packed-views.json'
    if directory.resolve() != (ROOT / 'public').resolve() or not index.is_file():
        return {}
    result = {}
    for key, (_, _, _, digest) in json.loads(index.read_text()).items():
        if not re.fullmatch(r'/views/cl[0-9]+-[0-9]+[.]jpg', key) or not re.fullmatch('[a-f0-9]{64}', digest):
            raise ValueError('Invalid studio photo index')
        result[key] = digest
    return result


def manifest(directory):
    photos = {
        '/' + path.relative_to(directory).as_posix(): sha(path.read_bytes())
        for path in sorted(directory.rglob('*')) if path.suffix in ('.jpg', '.png')
    }
    for key, digest in packed_views(directory).items():
        if photos.setdefault(key, digest) != digest:
            raise ValueError(f'Different studio image {key}')
    return photos


def catalog_manifest(root):
    path = root / 'scripts' / 'studioShards.json'
    if not path.exists():
        return {}
    out = {}
    for name, value in json.loads(path.read_bytes()).items():
        if not re.fullmatch(r'cl[0-9]{6}\.json\.gz', name) or not re.fullmatch('[0-9a-f]{64}', value):
            raise ValueError(f'Invalid catalogue entry {name}')
        out['/catalog/' + name] = value
    return out


def index_manifest(root):
    """Only lean source bundles share the two catalogue indexes with the tour."""
    path = root / INDEX_RECIPE
    if not path.exists():
        return {}
    entries = json.loads(path.read_bytes())
    if (not isinstance(entries, dict) or set(entries) != set(INDEX_KEYS) or
            not all(isinstance(h, str) and re.fullmatch('[0-9a-f]{64}', h) for h in entries.values())):
        raise ValueError('Invalid catalogue indexes')
    return entries


def restore(html, destination, entries):
    # Never execute HTML. Only materialise predetermined files, inside the
    # media directory, after the whole set has passed the SHA-256 checks.
    pending = set(entries)
    install = []
    destination.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=destination) as tmp, html.open('rb') as stream:
        for name, b in media_records(stream, entries):
            if name not in pending or (name not in INDEX_KEYS and not re.fullmatch(
                    r'/(?:(?:[\w-]+/)*[\w.-]+\.(?:jpg|png)|catalog/cl[0-9]{6}\.json\.gz)', name)):
                raise ValueError(f'Duplicate or invalid resource name {name}')
            pending.remove(name)
            f = destination / name[1:]
            if destination.resolve() not in f.resolve().parents:
                raise ValueError(f'Invalid destination {name}')
            if sha(b) != entries[name]:
                raise ValueError(f'Media does not match this edition: {name}')
            if f.exists():
                if sha(f.read_bytes()) != entries[name]:
                    raise FileExistsError(f'Existing file differs, nothing changed: {name}')
                continue
            staged = Path(tmp) / str(len(install))
            staged.write_bytes(b)
            install.append((staged, f))
        if pending:
            raise ValueError(f'Missing {len(pending)} files, starting with {min(pending)}')
        for staged, target in install:
            target.parent.mkdir(parents=True, exist_ok=True)
            staged.rename(target)
    print(f'{len(entries)} resources checked, {len(install)} restored')


def restore_research(root, hashes):
    """Rebuild research copies only for byte-identical photos in the lean edition."""
    recipe = root / RESEARCH_MEDIA
    if not recipe.is_file():
        return
    copies = json.loads(recipe.read_text(encoding='utf-8'))
    pending = []
    for name, key in copies.items():
        if not re.fullmatch(r'research/(?:[\w-]+/)*[\w.-]+\.(?:jpg|png)', name):
            raise ValueError(f'Invalid research file name: {name}')
        if key not in hashes or not re.fullmatch(r'/(?:[\w-]+/)*[\w.-]+\.(?:jpg|png)', key):
            raise ValueError(f'Unknown gallery image: {key}')
        source, dest = root / 'public' / key[1:], root / name
        if (root / 'research').resolve() not in dest.resolve().parents or dest.is_symlink():
            raise ValueError(f'Invalid research destination: {name}')
        if sha(source.read_bytes()) != hashes[key]:
            raise ValueError(f'Mismatched gallery image: {key}')
        if dest.exists():
            if sha(dest.read_bytes()) != hashes[key]:
                raise FileExistsError(f'Existing research file differs: {name}')
        else:
            pending.append((source, dest, hashes[key]))
    for source, dest, digest in pending:
        dest.parent.mkdir(parents=True, exist_ok=True)
        with dest.open('xb') as out:
            out.write(source.read_bytes())
        if sha(dest.read_bytes()) != digest:
            raise ValueError(f'Failed to restore {dest}')
    print(f'{len(copies)} research images checked, {len(pending)} restored')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('html', nargs='?', type=Path, default=ROOT / 'Louvre.html')
    args = parser.parse_args()
    hashes = json.loads((ROOT / 'media-sha256.json').read_text(encoding='utf-8'))
    hashes.update(catalog_manifest(ROOT))
    hashes.update(index_manifest(ROOT))
    restore(args.html, ROOT / 'public', hashes)
    restore_research(ROOT, hashes)
    if (ROOT / 'inventory-restore.json').is_file():
        from inventory import restore_inventory
        restore_inventory(ROOT)

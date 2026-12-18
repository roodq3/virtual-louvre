"""Optional AVIF previews for the standalone collection review page.

Reads a JSON list of source paths on stdin. The JS builder consumes a
length-prefixed preview per source, in input order. Use zero to retain the
existing fallback if no smaller preview can be made. Never alters originals.
"""
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from io import BytesIO
from pathlib import Path
import json
import struct
import sys

from PIL import Image, ImageOps, features


def preview(name, *, compact=False):
    path = Path(name)
    room = path.parent == Path('public/rooms')
    size = 1500 if room else (288 if compact else 480)
    quality = (43 if room else 42) if compact else (55 if room else 52)
    with Image.open(path) as src:
        if compact:
            # Let JPEG decoders downsample before loading large artwork scans.
            src.draft("RGB", (size, size))
        src.thumbnail((size, size), Image.Resampling.LANCZOS)
        photo = ImageOps.exif_transpose(src).convert('RGB')
    buf = BytesIO()
    photo.save(buf, format='AVIF', quality=quality, speed=8, max_threads=1)
    if buf.tell() >= path.stat().st_size:
        return b''
    with Image.open(buf) as check:
        check.load()
        if check.size != photo.size or check.format != 'AVIF':
            raise ValueError(f'Invalid preview for {name}')
    return buf.getvalue()


if __name__ == '__main__':
    if not features.check('avif'):
        sys.exit('AVIF encoding requires a Pillow build with libavif.')
    inputs = json.load(sys.stdin)
    compact = '--compact' in sys.argv[1:]
    encode = partial(preview, compact=compact)
    with ThreadPoolExecutor(max_workers=2) as pool:
        for i, data in enumerate(pool.map(encode, inputs), 1):
            sys.stdout.buffer.write(struct.pack('<I', len(data)))
            sys.stdout.buffer.write(data)
            if i % 250 == 0:
                print(f'{i}/{len(inputs)} review previews', file=sys.stderr, flush=True)

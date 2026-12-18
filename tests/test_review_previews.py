"""The maintenance guide may use smaller art previews without changing tour files."""
import hashlib
import io
import json
from pathlib import Path
import struct
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

try:
    from PIL import Image, features
except ImportError:
    features = None


@unittest.skipUnless(features and features.check("avif"), "Optional AVIF encoder not available")
class ReviewPreviewsTest(unittest.TestCase):
    def test_compact_edition_preserves_room_resolution_order_and_sources(self):
        script = Path(__file__).resolve().parents[1] / "scripts/review_previews.py"
        paths = ["public/objects/test.jpg", "public/rooms/test.jpg", "public/art/small.png"]
        with TemporaryDirectory() as folder:
            root = Path(folder)
            for name in paths:
                image = root / name
                image.parent.mkdir(parents=True)
                if name.endswith(".png"):
                    Image.new("RGB", (2, 2), "white").save(image)
                else:
                    Image.new("RGB", (1800, 900), "tan").save(image, quality=95)

            def digests():
                return [hashlib.sha256((root / name).read_bytes()).digest() for name in paths]

            before = digests()
            for flags, width in [([], 480), (["--compact"], 288)]:
                with self.subTest(flags=flags):
                    raw = subprocess.check_output(
                        [sys.executable, str(script), *flags],
                        input=json.dumps(paths).encode(),
                        cwd=root,
                    )
                    stream = io.BytesIO(raw)
                    for expected in [(width, width // 2), (1500, 750)]:
                        length, = struct.unpack("<I", stream.read(4))
                        with Image.open(io.BytesIO(stream.read(length))) as image:
                            image.load()
                            self.assertEqual(image.format, "AVIF")
                            self.assertEqual(image.size, expected)
                    # An already smaller PNG uses the existing zero-length fallback.
                    self.assertEqual(stream.read(), bytes(4))
                    self.assertEqual(before, digests())


if __name__ == "__main__":
    unittest.main()


"""Round-trip both binary indexes and reject mismatched or extra paths."""
import base64
import gzip
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from restore_media import INDEX_KEYS, INDEX_RECIPE, index_manifest, restore, sha


class IndexRestoreTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.dest = self.root / 'public'
        self.recipe = self.root / INDEX_RECIPE
        self.html = self.root / 'Louvre.html'
        self.payloads = {k: gzip.compress(json.dumps([k]).encode()) for k in INDEX_KEYS}
        self.expected = {k: sha(b) for k, b in self.payloads.items()}
        with self.html.open('wb') as out:
            for k, b in self.payloads.items():
                out.write(b'<script type="application/octet-stream" data-resource="' + k.encode() +
                          b'">' + base64.b64encode(b) + b'</script>\n')

    def test_lean_and_standard(self):
        self.assertEqual(index_manifest(self.root), {})
        self.recipe.write_text(json.dumps(self.expected))
        restore(self.html, self.dest, index_manifest(self.root))
        for k, b in self.payloads.items():
            self.assertEqual((self.dest / k[1:]).read_bytes(), b)

    def test_invalid_index_paths_or_hashes(self):
        for sample in ({}, [], dict(self.expected, **{'/catalog/../other.gz': 'f'*64}),
                       {k: '1' for k in self.expected}):
            self.recipe.write_text(json.dumps(sample))
            with self.assertRaises(ValueError):
                index_manifest(self.root)

    def test_no_partial_install(self):
        entries = self.expected.copy()
        entries[INDEX_KEYS[-1]] = 'f'*64
        with self.assertRaises(ValueError):
            restore(self.html, self.dest, entries)
        self.assertFalse(list(self.dest.rglob('*.gz')))


if __name__ == '__main__':
    unittest.main()


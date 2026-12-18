"""Lean bundles can share a photograph without coupling the restored files."""
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from restore_media import RESEARCH_MEDIA, restore_research, sha
from source_bundle import shared_research


class ResearchRestoreTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.src = self.root / 'public' / 'rooms' / 'chamber.jpg'
        self.src.parent.mkdir(parents=True)
        self.src.write_bytes(b'gallery image')
        self.dest = self.root / 'research' / 'chamber' / 'front.jpg'
        self.key = '/rooms/chamber.jpg'
        self.hashes = {self.key: sha(self.src.read_bytes())}

    def restore(self, entries):
        (self.root / RESEARCH_MEDIA).write_text(json.dumps(entries))
        restore_research(self.root, self.hashes)

    def test_roundtrip(self):
        recipe = {'research/chamber/front.jpg': self.key}
        self.restore(recipe)
        self.assertEqual(self.dest.read_bytes(), self.src.read_bytes())
        self.restore(recipe)
        self.dest.write_bytes(b'personal annotation')
        self.assertEqual(self.src.read_bytes(), b'gallery image')
        with self.assertRaises(FileExistsError):
            self.restore(recipe)

    def test_rejects_mismatched_bytes_and_paths(self):
        self.src.write_bytes(b'different edition')
        with self.assertRaises(ValueError):
            self.restore({'research/chamber/front.jpg': self.key})
        self.src.write_bytes(b'gallery image')
        for p in ('research/../front.jpg', 'src/front.jpg', 'research/notes.csv'):
            with self.assertRaises(ValueError):
                self.restore({p: self.key})
        self.assertFalse(self.dest.exists())

    def test_only_identical_research_photos_are_shared(self):
        import os
        here = Path.cwd()
        self.addCleanup(os.chdir, here)
        os.chdir(self.root)
        self.dest.parent.mkdir(parents=True)
        self.dest.write_bytes(self.src.read_bytes())
        other = Path('research/back.jpg')
        other.write_bytes(b'another image')
        note = Path('research/caption.txt')
        note.write_bytes(self.src.read_bytes())
        files = [other, note, self.dest.relative_to(self.root), self.src.relative_to(self.root)]
        self.assertEqual(shared_research(files, self.hashes), {'research/chamber/front.jpg': self.key})


if __name__ == '__main__':
    unittest.main()

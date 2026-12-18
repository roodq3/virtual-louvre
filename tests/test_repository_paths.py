"""Smoke tests that need only the public checkout, not the study edition."""
import csv
import json
from pathlib import Path
import re
import unittest
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]


class RepositoryPaths(unittest.TestCase):
    def test_inventory(self):
        with ZipFile(ROOT / 'Louvre-inventory.zip') as z:
            self.assertIn('Louvre-inventory.csv', z.namelist())
        for name in ('inventory.py', 'coverage.py'):
            text = (ROOT / 'scripts' / name).read_text(encoding='utf-8')
            self.assertIn("'Louvre-inventory.csv'", text)
            self.assertNotIn("'reports/Louvre-inventory.csv'", text)

    def test_inputs(self):
        for name in ('archive', 'art', 'cases', 'rooms'):
            with (ROOT / 'reports' / f'Louvre-{name}.csv').open(encoding='utf-8-sig') as f:
                self.assertTrue(next(csv.DictReader(f)))
        for name in ('catalogue', 'holdings', 'archiveIndex', 'roomImages'):
            self.assertTrue(json.loads((ROOT / 'src/catalog' / f'{name}.json').read_bytes()))

    def test_javascript_imports(self):
        for group in ('scripts', 'src', 'tests', 'research'):
            for p in (ROOT / group).rglob('*'):
                if p.suffix not in ('.js', '.mjs', '.cjs'):
                    continue
                pattern = r'''(?:from\s+|import\s*\(?|require\()['"](\.\.?/[^"']+)['"]'''
                for rel in re.findall(pattern, p.read_text(encoding='utf-8')):
                    self.assertTrue((p.parent / rel).is_file(), f'{p.name} -> {rel}')


if __name__ == '__main__':
    unittest.main()

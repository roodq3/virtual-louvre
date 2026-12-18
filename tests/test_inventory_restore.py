"""Small offline fixture for the catalogue-to-inventory round trip."""
import csv
import gzip
import hashlib
import io
import json
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from inventory import INVENTORY, RECIPE, SHEET, fingerprint, from_catalog, restore_inventory


class InventoryTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = root = Path(temp.name)
        self.output = root / INVENTORY
        self.recipe = root / RECIPE
        self.index = root / 'scripts' / 'studioShards.json'
        self.index.parent.mkdir()
        (root / 'public/catalog').mkdir(parents=True)
        shards = {}
        for i in (1, 0):
            ark = f'cl01000{i}020'
            record = dict(arkId=ark, collection='Objets', room='Salle 615' if i else '',
                          currentLocation='Salle 615' if i else 'non exposé', title='=test',
                          image=[], objectNumber=[], creator=[], dimension=[], displayDateCreated='',
                          materialsAndTechniques='', description='饰面\n bois', url='')
            record['modified '] = '2025'
            name = ark[:-3] + '.json.gz'
            data = gzip.compress(json.dumps({ark: record}).encode())
            (root / 'public/catalog' / name).write_bytes(data)
            shards[name] = hashlib.sha256(data).hexdigest()
        self.index.write_text(json.dumps(shards))
        with io.BytesIO() as blob:
            from_catalog(root, blob)
            self.check = fingerprint(blob)
        self.recipe.write_text(json.dumps(self.check))

    def test_order_count_utf8_and_spreadsheet_safety(self):
        self.assertEqual(self.check['rows'], 2)
        restore_inventory(self.root)
        self.assertEqual(fingerprint(self.output), self.check)
        with ZipFile(self.output) as z, z.open(SHEET) as fp:
            header, a, b = csv.reader(io.TextIOWrapper(fp, encoding='utf-8-sig', newline=''))
        self.assertEqual((header[0], len(header)), ('ARK', 17))
        self.assertEqual((a[0], a[2], a[8], a[11]), ('cl010000020', "'=test", '未展出', '饰面 bois'))
        self.assertEqual((b[0], b[8]), ('cl010001020', '有展厅字段'))
        stamp = self.output.stat().st_mtime_ns
        restore_inventory(self.root)
        self.assertEqual(self.output.stat().st_mtime_ns, stamp)
        self.recipe.write_text(json.dumps(dict(self.check, rows=1)))
        with self.assertRaises(FileExistsError):
            restore_inventory(self.root)
        self.assertEqual(fingerprint(self.output), self.check)

    def test_bad_shard_and_bad_recipe_do_not_publish(self):
        self.recipe.write_text(json.dumps(dict(self.check, csvSha256='0' * 64)))
        with self.assertRaisesRegex(ValueError, 'Inventory checksum'):
            restore_inventory(self.root)
        self.assertFalse(self.output.exists())
        next((self.root / 'public/catalog').glob('*.gz')).write_bytes(b'')
        with self.assertRaisesRegex(ValueError, 'Catalogue checksum'):
            restore_inventory(self.root)
        self.assertFalse(self.output.exists())

    def test_standard_bundle_needs_no_recipe(self):
        self.recipe.unlink()
        restore_inventory(self.root)
        self.assertFalse(self.output.exists())


if __name__ == '__main__':
    unittest.main()

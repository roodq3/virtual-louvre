"""Create a small factual snapshot from Louvre .json records in an offline cache.
Run from project root with the input folder as argument, then run npm test.
The archive files may be named {ark}.json or listed in an ARK->path JSON file.
"""
import json
from pathlib import Path
import subprocess
import sys

root=Path(sys.argv[1])
paths=json.loads(root.read_text()) if root.is_file() else {}
js="import {works} from './src/catalog/gallery.js'; console.log(JSON.stringify(works.map(w=>w.ark)))"
keys=json.loads(subprocess.check_output(['node','--input-type=module','-e',js]))
out={}
for key in sorted(keys):
    entry=json.loads(Path(paths.get(key,root/(key+'.json'))).read_bytes())
    assert entry['arkId']==key
    out[key]=dict(
        date=entry.get('modified ',entry.get('modified')),
        inventory=[q['value'] for q in entry['objectNumber']],
        room=entry['room'], location=entry['currentLocation'],
        # Circular panels, carved reliefs and sculptures also use diameter,
        # length, thickness and depth. Keep the museum's measurement names.
        dimensions=[[q['type'],q['value'],q['unit']] for q in entry['dimension']],
    )
Path('src/catalog/catalogue.json').write_text(json.dumps(out,ensure_ascii=False,indent=1)+'\n')

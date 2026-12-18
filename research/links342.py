"""Cross-check reciprocal links between separate Louvre records in room 342."""
import csv
import gzip
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
with (ROOT / 'research/342-audit.csv').open(encoding='utf-8-sig') as stream:
    museum = {r['ARK']: r for r in csv.DictReader(stream)}

def record(ark):
    with gzip.open(ROOT / 'public/catalog' / (ark[:-3] + '.json.gz')) as stream:
        return json.load(stream)[ark]

def edges(ark):
    for item in record(ark)['relatedWork']:
        other = item['objectUrl'].split('/')[-1]
        if other in museum:
            yield item['type'], other

with (ROOT / 'research/342-links.csv').open('w', encoding='utf-8-sig', newline='') as out:
    write = csv.writer(out).writerow
    write(['子件或配件', '馆藏号', '题名', '关联类型', '主体', '主体馆藏号', '主体题名',
           '反向关系', '子件档案', '主体档案', '历史柜号'])
    for ark in ['cl010383303', *['cl01029805' + str(n) for n in range(3, 8)]]:
        [(relation, parent)] = [e for e in edges(ark) if e[0] in ['Partie de', 'Ensemble']]
        [(rev, _)] = [e for e in edges(parent) if e[1] == ark]
        child, main = museum[ark], museum[parent]
        cabinet = child['2025年6月位置'].split(', ')[-1]
        assert cabinet == main['2025年6月位置'].split(', ')[-1]
        write([ark, child['馆藏号'], child['题名'], relation, parent, main['馆藏号'],
               main['题名'], rev, child['馆藏档案'], main['馆藏档案'], cabinet])

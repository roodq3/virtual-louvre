"""Create the local ARK partitions and a compact supplementary search index.
Usage: python scripts/collection_store.py /path/to/louvre_data.jsonl
"""
from archive import ROOT, lines, tidy, DIGEST
from collections import defaultdict, Counter
from pathlib import Path
import gzip, json, sys, re

def build(path):
    catalog = ROOT / 'public' / 'catalog'
    catalog.mkdir(exist_ok=True)
    pool = {k:{} for k in ['departments','locations','materials','kinds','origins','artists']}
    def ref(k,text):
        key = tidy(text)
        return pool[k].setdefault(key,len(pool[k]))
    rows, groups, seen = [], defaultdict(list), set()
    counts = Counter()
    def save(name, data):
        raw=json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()
        (catalog / (name+'.json.gz')).write_bytes(gzip.compress(raw,compresslevel=5,mtime=0))
    for raw in lines(path):
        if not raw.strip(): continue
        j=json.loads(raw)
        ark=j['arkId']
        assert ark not in seen and re.fullmatch('cl[0-9]{9}',ark)
        seen.add(ark)
        groups[ark[:-3]].append(raw)
        counts['photos']+=len(j['image'])
        counts['linked']+=bool(j['image'])
        if j['room']:
            counts['gallery']+=1
            continue
        loc=tidy(j['currentLocation'])
        counts['off' if loc=='non exposé' else 'other']+=1
        inv=' / '.join(tidy(q.get('value')) for q in j['objectNumber'])
        title=tidy(j['title']) or tidy(j['titleComplement'])
        kind=next((tidy(v.get('value')) for v in j['denominationTitle'] if v['type']=='Dénomination'),'')
        artist=' · '.join(dict.fromkeys(tidy(v['label']) for v in j['creator'] if v.get('label') and v.get('attributionLevel')=='Attribution actuelle'))
        d=(j['dateCreated'] or [{}])[0]
        rows.append([ark,inv,title,ref('departments',j['collection']),ref('locations',loc),
          ref('materials',j['materialsAndTechniques']),ref('kinds',kind),ref('origins',j['placeOfCreation']),
          ref('artists',artist),d.get('startYear'),d.get('endYear'),len(j['image'])])
    assert len(seen)==250769 and len(rows)==219617 and counts['gallery']==31152
    print(counts,len(groups),{k:len(t) for k,t in pool.items()},flush=True)
    partitions=len(groups)
    for k in sorted(groups):
        save(k,{item['arkId']:item for item in map(json.loads,groups.pop(k))})
    save('search',dict(sourceSHA256=DIGEST,rows=rows,**{k:list(a) for k,a in pool.items()}))
    (ROOT/'src/catalog/holdings.json').write_text(json.dumps(dict(counts,total=len(seen),partitions=partitions),indent=2)+'\n')
if __name__=='__main__':build(Path(sys.argv[1]))

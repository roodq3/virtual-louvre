"""Rebuild the historical room index, without fetching images or inventing positions.

python scripts/archive.py /path/to/louvre_data.jsonl
Source: https://huggingface.co/datasets/Agathe1489/Louvre-ARK (June 2025).
Files split into numerically ordered byte ranges are accepted as a directory.
The reduced gzipped archive is committed. Reprocessing is optional.
"""
import csv, gzip, hashlib, json, re, sys, subprocess
from collections import Counter
from pathlib import Path
from functools import lru_cache

DIGEST = '0390fcc3f456bbd4bc9b8eeacd01dc4a4eb7a96f86a7c6e12a15c13b1c44b5f2'
ROOT = Path(__file__).resolve().parents[1]
src = ROOT / 'src/catalog'
base = 'https://collections.louvre.fr/'
js = """import {zones} from './src/core/palace.js'
console.log(JSON.stringify(zones.map(({key,id,n,wing,title,level})=>({key,id,n,wing,title,level}))))"""
zones=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],cwd=ROOT))
known=json.loads((src/'catalogue.json').read_text())
plan={z['key']: z for z in zones}

def lines(path):
    files = [path] if path.is_file() else sorted(path.glob('[0-9]*'))
    carry=b''
    digest=hashlib.sha256()
    for file in files:
        with file.open('rb') as f:
            while chunk:=f.read(2**20):
                digest.update(chunk)
                parts=(carry+chunk).split(b'\n')
                carry=parts.pop()
                yield from parts
    if carry: yield carry
    if digest.hexdigest()!=DIGEST:
        raise ValueError('Different archive edition. Review mappings before importing.')

@lru_cache(None)
def assignment(room,location):
    # Keep the original room and location fields, even when the visitor map
    # groups the lower levels or gives a specific terrace a separate polygon.
    m=re.fullmatch(r'(.+), Aile Aile (Denon|Sully|Richelieu), Niveau (-?\d)',room)
    if not m:return '', 'unmapped'
    name,wing,level=m[1],m[2],int(m[3])
    pool=[z for z in zones if z['wing']==wing]
    def match(items,kind):
        return (items[0]['key'],kind) if len(items)==1 else ('','unmapped')
    if name in ('Salle 227','Salle 227 bis'):
        ident='291726' if name=='Salle 227' else '296708'
        return match([z for z in pool if z['id']==ident and z['level']==level], 'number')
    if name in ('Salle 102','Salle 105') and location.endswith(' - RDC'):
        return match([z for z in pool if z['n']==name[6:] and z['level']==0],'terrace')
    if name=='Salle 323' and level==-1 and "Crypte d'Osiris" in location:
        return match([z for z in pool if z['id']=='291598'],'planLevel')
    if name in ('Salle 186','Salle 187') and level==-2:
        ident='296499' if name=='Salle 187' else '292042' if '[OMER]' in location else '292043' if '[AI]' in location else None
        return match([z for z in pool if z['id']==ident],'planLevel')
    pool=[z for z in pool if z['level']==level]
    if re.fullmatch(r'Salle \d+',name):
        return match([z for z in pool if z['n']==name[6:]],'number')
    return match([z for z in pool if z['title']==name],'name')

def tidy(s):
    return ' '.join(str(s or '').split())

def photo(d):
    url=d.get('urlImage','')
    if not re.fullmatch(r'https://collections\.louvre\.fr/media/cache/(large|original)/[0-9]+/[0-9]+/[0-9]+_OG\.JPG',url):return None
    return [url[len(base+'media/cache/'):],tidy(d.get('copyright')),tidy(d.get('type'))]

def reduce_entry(j,loc):
    # Values retain the wording of the museum. No generated object attributions.
    d=(j.get('dateCreated')or [{}])[0]
    creators=[tidy(v.get('label')) for v in j.get('creator',[]) if v.get('label') and v.get('attributionLevel')=='Attribution actuelle']
    dims=[[q['type'],tidy(q.get('displayDimension'))] for q in j['dimension']
          if q['type']in ['Hauteur','Largeur','Profondeur','Diamètre','Longueur','Epaisseur','Poids']][:6]
    mats=tidy(j['materialsAndTechniques'])
    dates=tidy(j['displayDateCreated']).removeprefix('Date de création/fabrication : ')
    images=[x for i in j['image'][:4] if (x:=photo(i))]
    if bool(j['image'])!=bool(images):raise ValueError(j['arkId'])
    return dict(ark=j['arkId'],ref=loc,inv=' / '.join(tidy(q.get('value'))for q in j['objectNumber']),
          title=tidy(j['title'])or tidy(j.get('titleComplement')),artist=' · '.join(dict.fromkeys(creators[:3])),
          period=dates,years=[d.get('startYear'),d.get('endYear')],material=mats,dims=dims,images=images,
          modified=j['modified '],department=j['collection'],
          kind=next((tidy(v.get('value')) for v in j['denominationTitle'] if v['type']=='Dénomination'),''),
          origin=tidy(j['placeOfCreation']),
          note=tidy(j['description'])[:1500]+('…' if len(tidy(j['description']))>1500 else ''))

def safe(s):
    return "'"+s if isinstance(s,str) and s.startswith(('=','+','-','@')) else s

def main(source):
    seen=set()
    places=[]
    locs={}
    rows=[]
    counts=Counter()
    checked=0
    for raw in lines(source):
        if not raw.strip():continue
        checked+=1
        # This edition serializes missing room fields as an empty JSON string.
        if b'"room": ""' in raw:continue
        j=json.loads(raw)
        room,loc=j['room'],j['currentLocation']
        if not room:continue
        key,method=assignment(room,loc)
        if (room,loc) not in locs:
            locs[room,loc]=len(places)
            places.append(dict(room=room,location=loc,key=key,method=method))
        v=reduce_entry(j,locs[room,loc])
        assert v['ark'] not in seen
        seen.add(v['ark'])
        if key:counts[key]+=1
        rows.append(v)
    assert checked==250769 and len(rows)==31152
    stats=dict(scanned=checked,total=len(rows),mapped=sum(counts.values()),rooms=len(counts),
               withPhoto=sum(bool(j['images']) for j in rows),counts=dict(sorted(counts.items())))
    print({k:v for k,v in stats.items() if k!='counts'})
    print('unassigned',Counter(p['room']for p in places if not p['key']))
    payload=dict(edition='2025-06',sourceSHA256=DIGEST,places=places,rows=rows)
    (ROOT/'public'/'archive.json.gz').write_bytes(gzip.compress(json.dumps(payload,ensure_ascii=False,separators=(',',':')).encode(),compresslevel=6,mtime=0))
    (src/'archiveIndex.json').write_text(json.dumps(stats,indent=2)+'\n')
    with (ROOT/'reports/Louvre-archive.csv').open('w',encoding='utf-8-sig',newline='')as f:
        writer=csv.writer(f,quoting=csv.QUOTE_ALL)
        writer.writerow(['ARK','馆藏编号','法文题名','作者或归属','时间','材质与技法','馆方展厅原文','馆方具体位置','模型图区','匹配方式','模型厅号','模型层','档案修订','馆方链接','首图链接','图像署名','精选档案另有位置记录','档案链接参数'])
        for v in rows:
            ref=places[v['ref']]
            z=plan.get(ref['key'],{})
            image=v['images'][0]if v['images']else None
            ark=v['ark']
            writer.writerow(map(safe,[ark,v['inv'],v['title'],v['artist'],v['period'],v['material'],ref['room'],ref['location'],ref['key'],ref['method'],z.get('n')or '',z.get('level',''),v['modified'],base+'en/ark:/53355/'+ark,
                base+'media/cache/'+image[0] if image else '',image[1] if image else '',
                '是' if ark in known and known[ark]['room']!=ref['room'] else '', '?ark='+ark]))

if __name__=='__main__':main(Path(sys.argv[1]))

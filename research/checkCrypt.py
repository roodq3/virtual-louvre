"""Reconcile study data for Sully 337 and 338. No network required.

Optional --photos checks the originals, named ARK plus a hyphen and the
zero-based *revised* image number. The original archive is left untouched.
"""
from pathlib import Path
from collections import Counter
from hashlib import sha256
import argparse
import csv
import gzip
import json
import statistics

root=Path(__file__).parent
parser=argparse.ArgumentParser()
parser.add_argument('--photos',type=Path)
params=parser.parse_args()

def read(room,name):
    with (root / f'{room}-{name}.csv').open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))

def index(rows):
    result={r['ARK']: r for r in rows}
    assert len(rows)==len(result)
    return result

def check(n,plate,digest,counts,total,added):
    assert sha256((root / plate).read_bytes()).hexdigest()==digest
    survey=index(read(n,'audit'))
    desc=index(read(n,'readings'))
    images=read(n,'plates')
    assert Counter(w['复核分类'] for w in survey.values())==counts
    assert survey.keys()==desc.keys()=={im['ARK'] for im in images}
    assert len(images)==total and len([im for im in images if not im['旧图序']])==added
    for ark,row in survey.items():
        with gzip.open(root.parent / 'public/catalog' / (ark[:-3]+'.json.gz')) as f:
            old=json.load(f)[ark]
        inv=desc[ark]['馆藏号']
        assert inv==old['objectNumber'][0]['value']==row['馆藏号'].split(' | ')[0]
        assert f'Salle {n} ' in old['currentLocation'] and all(desc[ark].values())
        assert desc[ark]['馆方档案'].endswith('/'+ark)
        selected=[im for im in images if im['ARK']==ark]
        assert len(selected)==int(row['复核馆图数'])
        order=[int(im['旧图序'] or 0) for im in selected]
        assert sorted(j for j in order if j)==list(range(1,len(old['image'])+1))
        if inv in ('N 131 A','N 131 B'):
            assert order==([0,2,3,1] if inv=='N 131 A' else [0,2,3,1,4])
        for j,im in enumerate(selected):
            assert int(im['图序'])==j+1 and im['馆藏号']==inv
            assert len(bytes.fromhex(im['SHA-256']))==32 and im['署名']
            assert int(im['宽像素'])>0 and int(im['高像素'])>0
            if im['旧图序']:
                original=old['image'][int(im['旧图序'])-1]
                assert original['urlImage']==im['馆方图像'] and original['copyright']==im['署名']
            else:
                assert j==0 and inv in ('N 131 A','N 131 B')
            if params.photos:
                assert sha256((params.photos/f'{ark}-{j}.jpg').read_bytes()).hexdigest()==im['SHA-256']
    print(n,len(survey),'bilingual records,',total,'referenced photographs,',added,'additional')
    return survey

study=check(337,'_E1A8061.jpg','5f17fa555ae7a285508bfcf9b0cb11cd5895682edb52c8ad1bb14e6b90a40cb6',
            {'同厅':1,'其他厅':1,'未展出':6},23,0)
crypt=check(338,'ER980432.jpg','874468e15d8772e4f95a0c2ab3b1a4db45337c8f9ad6b7be939883a0de7de966',
            {'同厅':3},20,2)

# Compare heights on the same vertical plane. The ledge in _E1A8061
# stands slightly forward of the stela. Keep this as a first estimate.
h=float(study['cl010022810']['高度cm'])/100
k=(545-359)/h
print('N 158, pixels/metre, support height and width of face:',round(k,1),round((627-545)/k,2),round((959-869)/k,2))
sphinx=float(crypt['cl010010062']['高度cm'])/100
# ER980432 at 1318x694 and Rama IMG 8378 at a working width of 1100.
scales=[(528-403)/sphinx,(407-155)/sphinx]
pedestals=[(555-528)/scales[0],(474-417)/scales[1]]
print('N 23, height approximations:',[round(d,3) for d in pedestals], 'mean', round(statistics.mean(pedestals),3))
assert all(.35<v<.45 for v in pedestals)
proofs=read(338,'evidence')
assert {int(p['页面编号']) for p in proofs}=={72089194,72089202,101244363,101244364,124146200}
for p in proofs:
    assert p['摄影者'] and p['许可'] and len(bytes.fromhex(p['SHA-256']))==32

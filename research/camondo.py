"""Recalculate section bounds for OA 7339 and the outlines of the two clocks
and the paired andirons. Inputs are the accession plates in 607-plates.csv.
The profiles are geometric aids, not measured depths or a photogrammetric scan.
"""
from pathlib import Path
import json
import cv2
import numpy as np

root = Path(__file__).resolve().parents[1]
profiles = {}
for key, name, box, method in [
    ('front','art/2073',(.16,.043,.724,.813),'bronze'),
    ('depth','views/cl010099566-1',(.311,.242,.825,.845),'bronze'),
    ('clock','art/2064',(.094,.094,.891,.916),'gold'),
    ('cartel','art/2075',(.293,.055,.789,.895),'porcelain'),
    ('left','art/2069',(.033,.214,.506,.867),'gold'),
    ('right','art/2069',(.511,.214,.97,.867),'gold'),
]:
    img = cv2.imread(str(root / 'public' / (name + '.jpg')))
    h,w = img.shape[:2]
    l,t,r,b = np.rint(np.array(box)*[w,h,w,h]).astype(int)
    part = img[t:b,l:r]
    hue,sat,val = cv2.split(cv2.cvtColor(part,cv2.COLOR_BGR2HSV))
    if method=='gold':
        mask=(sat>57)|(val<115)
    elif method=='bronze':
        mask=val<190
    else:
        mask=(sat>32)|(val<121)|(val>187)
    rows=[]
    for chunk in np.array_split(mask,104):
        cols=np.flatnonzero(chunk.any(axis=0))
        if cols.size:
            rows.append([int(np.rint(255*a/(r-l-1))) for a in [cols.min(),cols.max()]])
        else:
            rows.append(rows[-1] if rows else [126,129])
    profiles[key]={'box':box,'rows':rows}
(root/'src/rooms/camondo/camondoProfiles.json').write_text(json.dumps(profiles,separators=(',',':'))+'\n')


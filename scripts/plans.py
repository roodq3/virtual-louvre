"""Convert the Louvre visitor plans to wall contours, room polygons and occupancy.
Run with a cache directory containing f{floor}.svg, roomlist, photo/{id}.jpg.
Dependencies: cairosvg, opencv-python-headless, numpy, pillow, requests, bs4.
"""
from pathlib import Path
import json, re, sys
import xml.etree.ElementTree as ET
import cv2 as cv
import numpy as np
from cairosvg import svg2png
from PIL import Image
import requests
from bs4 import BeautifulSoup

base='https://collections.louvre.fr'
cache=Path(sys.argv[1]); cache.mkdir(exist_ok=True)
def fetch(file,path):
 if not file.exists():
  r=requests.get(base+path,timeout=30);r.raise_for_status();file.write_bytes(r.content)
 return file
index=cache/'roomlist'
if not index.exists():
 cards=BeautifulSoup(fetch(cache/'acc','/en/plan-accessible').read_bytes(),'html.parser')
 info={}
 for c in cards.select('.map-artwork-item'):
  title=c.h3.get_text(strip=True)
  no=re.search(r'Salle (\d+)',title)
  info[c.a['href'].split('=')[-1]]=dict(n=no[1] if no else None,title=title,wing=c.find_previous('h2').text.strip().split()[0],img=c.div.get('style',"''").split("'")[1],credit=c.div.get('data-title',''))
 index.write_text(json.dumps(info))
info=json.loads(index.read_text())
S=5
def shape(mask,offset=(0,0),eps=1.12):
 cs,_=cv.findContours(mask,cv.RETR_LIST,cv.CHAIN_APPROX_SIMPLE,offset=offset)
 return [((c2.reshape(-1,2)+0.5)/S).ravel().tolist() for c in cs if abs(cv.contourArea(c))>=6 and len(c2:=cv.approxPolyDP(c,eps,True))>=3]

def color(id):
 # Sample large, relatively smooth upper wall areas at the sides of the photograph.
 file=cache/'photo'/(id+'.jpg')
 if not file.is_file():return None
 im=np.asarray(Image.open(file).convert('RGB').resize((160,100))).astype(float)
 edges=np.abs(im[1:]-im[:-1]).mean(2)
 sel=(edges<6)&(np.indices(edges.shape)[0]>15)&(np.indices(edges.shape)[0]<49)&(abs(np.indices(edges.shape)[1]-80)>33)
 v=im[:-1][sel];v=v[(v.mean(1)>44)&(v.mean(1)<224)]
 if len(v)<70:return None
 return ''.join('%02x'%x for x in np.median(v,axis=0).astype(int))

def thresholds(f,labels):
 # A gap of just 0.8 SVG units appears along the short edges of a stair
 # pictogram. Rejoin only the ends that meet the adjoining room(s). Where
 # there are twin flights, follow one. The strip itself has no room number.
 flights={
  -1:[(515,350,517,356),(834,338,838,342)],
  0:[(810,346,813,350),(815,154,819,160),
     (441,353,446,357),(435,363,439,368),
     (517,353,523,357),(543,353,549,357),
     (715,153,721,155),(921,235,925,241),(922,262,926,268),
     (836,335,841,339)],
  2:[(716,153,720,156),(838,150,842,153),(741,275,745,278),
     (817,343,820,346),(728,163,731,170),(929,162,932,169),
     (741,321,744,327),(841,344,848,347)]}
 for x,y,r,b in flights.get(f,[]):
  a=labels[y*S:b*S,x*S:r*S]
  a[a==0]=250

def continents(labels,zones):
 # Page 2 of the May 2026 visitor guide. The Collections SVG omits the
 # ground floor under 718. Retain both the outer outline and inner divider
 # as printed. Measurements are in PDF page coordinates normalised to 970.
 outer=[(349.53,1265.61),(334.34,1266.8),(332.38,1250.17),(258.41,1255.88),
        (259.04,1272.7),(259.26,1278.66),(259.49,1284.9),(351.09,1277.23)]
 inner=[(314.89,1274.58),(314.29,1268.15),(267.72,1271.68),(268,1277.92),
        (265.87,1278.14),(265.29,1263.61),(267.34,1263.38),(267.64,1269.87),
        (314.12,1266.35),(313.43,1258.98),(319.53,1258.41),(320.99,1274.01)]
 def points(pts):
  result=[]
  for x,y in pts:
   t=(y-1255.88+.077*(x-258.41))/29.02
   a=(x-258.41-t*1.08)/(73.97+t*2.45)
   result.append((189.8+84.6*a+.7*t,404-1.84*a+40.2*t))
  return np.rint(np.asarray(result)*S).astype('int32')
 patch=np.zeros_like(labels)
 cv.fillPoly(patch,[points(outer)],1)
 cv.fillPoly(patch,[points(inner)],0)
 # 424, 427 and 433 are the guide's three anchors. These partitions
 # classify the open floor, they do not generate any extra walls.
 j,i=np.where(patch)
 labels[j,i]=np.where(i>255*S,len(zones)+2,
    np.where(j<(424.7-.021*(i/S-190))*S,len(zones)+1,len(zones)+3))
 for n in ('424','427','433'):
  zones.append(dict(id='plan-'+n,n=n,title='Galerie des cinq continents',
   wing='Denon',dept='Continents',img='',credit='',tone=None))

def plan(f):
 root=ET.parse(fetch(cache/f'f{f}.svg',f'/assets/svg/niveau{f}.svg')).getroot()
 root.remove(root.find(".//*[@id='ailes']"))
 rooms=list(root.find(".//*[@id='salles']"))
 zones=[]
 for i,item in enumerate(rooms,1):
  k=item.get('data-name'); no=item.get('id')[1:].split('-')[0]
  d=info.get(k,{})
  n=d.get('n',no)
  wing=d.get('wing')or('Denon' if int(n) in range(160,200)or int(n)in range(400,500) or int(n)in range(700,800)else 'Richelieu' if int(n)<600 and int(n)>=500 else 'Sully')
  zones.append(dict(id=k,n=n,title=re.sub(r'^Salle \d+(?: bis)?(?: - )?','',d.get('title','')),wing=wing,dept=item.get('class').split('-')[0],img=d.get('img',''),credit=d.get('credit',''),tone=color(k)))
  item.set('style',f'fill:rgb({i},{(i*71)%227},255)')
 def draw():
  data=svg2png(bytestring=ET.tostring(root),output_width=950*S,output_height=478*S,background_color='#000000')
  return cv.imdecode(np.frombuffer(data,np.uint8),cv.IMREAD_COLOR)
 root.set('viewBox','0 0 950 478')
 mask=root.find(".//*[@id='masque']")
 for el in mask.iter():
  if el.get('class','').startswith('Pyramide'):el.set('style','display:none')
 raw=draw()
 b,g,r=cv.split(raw)
 labels=np.where((b==255)&(g==((r.astype(int)*71)%227)),r,0).astype('uint8')
 service=((r==206)&(g==206)|(r==201)&(g==203)).astype('uint8')
 if f==-1:service|=((r==246)&(g==246)&(b==246)).astype('uint8')
 # The stair icons cut the underlying plan into narrow strips.
 service=cv.morphologyEx(service,cv.MORPH_CLOSE,np.ones((9,9),np.uint8))
 walk=cv.morphologyEx(((labels!=0)|service).astype('uint8'),cv.MORPH_CLOSE,np.ones((4,4),np.uint8),anchor=(1,1))
 walk=np.roll(walk,(1,1),(0,1))
 root.remove(mask)
 b0,g0,r0=cv.split(draw())
 r0[(b0!=255)|(g0!=((r0.astype(int)*71)%227))]=0
 labels=np.where((walk>0)&(labels==0),np.where(r0>0,r0,250),labels).astype('uint8')
 # Fill individual seam pixels in shared thresholds.
 labels[(walk>0)&(labels==250)&(service==0)]=cv.dilate(np.where(labels==250,0,labels).astype('uint8'),np.ones((5,5),np.uint8))[(walk>0)&(labels==250)&(service==0)]
 if f==-1:
  # The lower concourse and entrances are drawn on the same SVG as -1.
  labels[177*S:328*S,208*S:702*S]=np.where(labels[177*S:328*S,208*S:702*S]==250,249,labels[177*S:328*S,208*S:702*S])
 # Remove pictograms (pyramid on upper maps, escalator bars and spiral
 # stairs under the pyramid). They indicate a change of level, not walls.
 if f>=0:
  labels[206*S:276*S,500*S:600*S]=0
 if f==-1:
  labels[220*S:288*S,505*S:557*S]=249
  labels[198*S:306*S,526*S:536*S]=249
  labels[245*S:262*S,561*S:582*S]=249
 # Both views of the covered sculpture courts show open sight lines
 # across their terraces. Only flatten internal stair / retaining-wall
 # marks inside their footprints, excluding neighbouring rooms.
 if f in (-1,0):
  for n,(l,t,r,b) in [('102',(449,96,506,131)),('105',(559,106,614,130)),('105',(568,110,587,137))]:
   k=next(i for i,z in enumerate(zones,1)if z['n']==n)
   region=labels[t*S:b*S,l*S:r*S]
   region[(region==0)&(r0[t*S:b*S,l*S:r*S]==k)]=k
 # At the head of Daru the plan draws a line across the stair threshold.
 if f==1:
  labels[349*S:357*S,654*S:658*S]=132
 thresholds(f,labels)
 if f==0: continents(labels,zones)
 # Each map code is stored intact in a lossless channel. No JPEG interpolation.
 walk=(labels>0).astype('uint8')
 count,idx,stats,_=cv.connectedComponentsWithStats(walk,8)
 keep=(stats[:,cv.CC_STAT_AREA]>120);keep[0]=False
 labels[~keep[idx]]=0
 walk=(labels>0).astype('uint8')
 walls=shape(walk)
 print('floor',f, 'components',sum(keep),'wall segments',sum(map(len,walls))//2)
 for i,z in enumerate(zones,1):
  rect=(labels==i).astype('uint8')
  # Ignore isolated antialiased pixels with an unrelated room code.
  rect=cv.morphologyEx(rect,cv.MORPH_OPEN,np.ones((3,3),np.uint8))
  x,y,w,h=cv.boundingRect(rect)
  part=(labels[y:y+h,x:x+w]==i).astype('uint8')
  if not part.any():
   print('missing',z['id'],z['n'],x,y,w,h)
   continue
  z['poly']=shape(part,(x,y),1.45)
  # Pole of inaccessibility is preferable to geometric centre for L-shaped rooms.
  d=cv.distanceTransform(np.pad(part,1),cv.DIST_L2,5)[1:-1,1:-1]
  a,b=np.indices(d.shape); d=d-.014*np.hypot(a-h/2,b-w/2)
  v,u=np.unravel_index(d.argmax(),part.shape)
  z['at']=[(x+u+.5)/S,(y+v+.5)/S]
  z['bounds']=[round(k/S,1)for k in (x,y,w,h)]
  if not z['poly']or d.max()<4: print('thin',z['id'],z['n'],d.max())
 cv.imwrite('public/maps/'+str(f)+'.png',labels,[cv.IMWRITE_PNG_COMPRESSION,9])
 return dict(zones=zones,walls=walls)
json.dump({str(i):plan(i)for i in [-1,0,1,2]},open('src/core/levels.json','w'),ensure_ascii=False,separators=(',',':'))

from pathlib import Path
import csv,statistics
# Ground-contact and horizontal top edges read on the 2200x1467 original.
# Approximate subject base height above deck incl. small individual plinths.
a=list(csv.DictReader(open(Path(__file__).parent / '344-sightings.csv',encoding='utf-8-sig')))
cx=1073;hy=770;f=35*2200/36
# Original pixels. Deck surface y approximated from stone tangent at the
# foot of each sculpture. The centre block sits on a taller white plate.
decklevels=[1095,1070,1093,1103,1048]
H=statistics.median((y-hy)/float(r['每米像素'])for y,r in zip(decklevels,a))
def cam(x,y,h=H):return ((x-cx)*h/(y-hy),f*h/(y-hy))
print('Camera height over deck',H)
front=cam(1073,1126)[1]
width=cam(1778,1126)[0]-cam(399,1126)[0]
print('Deck width',width, 'front',front)
print('Slab thickness',45/f*front)
# Toe kick inset on the two long edges (6-9 % estimated on the short edges).
toeDepth=front+.12
camera=toeDepth*(1216-hy)/f
print('Camera height',camera,'podium total',camera-H)
print('Rails sampled from right edge, frontal and distal',cam(1651,1094),cam(1539,996))
for r in a:
 inv=r['馆藏号'];x=float(r['相对中轴向右米']);z=float(r['轴向距相机米']);y=int(r['底像素'])
 print(inv,'lateral',round(x,2),'depth from podium lip',round(z-front,2),'bottom',round(camera-(y-hy)*z/f,2))

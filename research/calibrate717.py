"""Reproject the documented frames in Louvre images salle717_AE260001 (1500 by 878)
and salle718_AE260012 (1500 by 911). Source points are pixels in the original files.
Distances are metres. Perspective is an estimate, not a camera calibration certificate.
Run with python research/calibrate717.py and NumPy / SciPy.
"""
from math import sin,cos
from scipy.optimize import least_squares
from pathlib import Path
import numpy as np,json
# west wall. Coordinate z rises towards camera; right = -z
obs=[
 ('059588',[(264,283),(353,304),(351,414),(264,406)],14.33),
 ('066758',[(367,307),(440,326),(437,425),(366,417)],12.94),
 ('060743',[(455,336),(567,360),(564,537),(454,544)],11.08),
 ('059590',[(578,360),(620,371),(617,448),(575,444)],9.17),
 ('059589',[(626,373),(661,380),(661,453),(625,449)],7.83),
 ('066826',[(301,429),(411,439),(408,541),(299,546)],13.73),
 ('059592',[(592,455),(646,460),(643,532),(590,535)],8.46),
 ('059591',[(974,460),(1058,458),(1057,530),(974,531)],4.18)]
# The five additional paintings flank the two windows on the north wall.
from check718 import rows
north_ids = ["066803", "065476", "065465", "059573", "066904"]
observations = {row["实景细节编号"]: row for row in rows("denon-studies.csv")}
for number, (ark, station) in enumerate(zip(north_ids, (0.56, 0.56, 4.18, 8.45, 8.45)), 1):
 row = observations["wall717-"+str(number)]
 corners = [(float(row[k+"X"]), float(row[k+"Y"])) for k in ("左上","右上","右下","左下")]
 obs.append((ark, corners, station))
works=json.loads((Path(__file__).resolve().parents[1]/'src/rooms/italian/italianArt.json').read_text())
def dims(a):
 return next(w['frame'] for w in works if w['ark']=='cl010'+a)
params=[(a,pts,dims(a))for a,pts,start in obs]
def residual(p,debug=False):
 f,oc,angle,x,z,eye,width,*entries=p
 c,s=cos(angle),sin(angle)
 def screen(xx,zz,y):
  dep=(x-xx)*s+(z-zz)*c
  return 750+f*((xx-x)*c+(z-zz)*s)/dep,oc+f*(eye-y)/dep
 out=[(eye-1.63)/.16,(f-1130)/271,(oc-439)/85,(width-9.21)/.6]
 if debug:print('Focal horizon angle x z eye width',p[:7].round(4))
 for i,(a,pts,(w,h)) in enumerate(params):
  k,y=entries[i*2:i*2+2]
  mark=[]
  for (dx,dy),(u,v) in zip([(-1,1),(1,1),(1,-1),(-1,-1)],pts):
   xx=.12 if i<7 else k+dx*w/2
   zz=k-dx*w/2 if i<7 else .12
   uv=screen(xx,zz,y+dy*h/2)
   mark.extend([uv[0]-u,uv[1]-v])
   out.extend([(uv[0]-u)/3.8,(uv[1]-v)/3.8])
  if debug:print(a,round(k,3),round(y,3),round(max(abs(j)for j in mark),2))
 for xx,zz,px,py in [(0,0,842,568),(width,0,1251,583)]:
  u,v=screen(xx,zz,0)
  out.extend([(u-px)/8,(v-py)/8])
 if debug:
  def west(u):return z-x*(c+(u-750)/f*s)/(s-(u-750)/f*c)
  print('717 pier width',round(west(230)-west(666),3))
  for u,v in [(230,658),(666,596),(741,585),(843,568)]:print('west',u,round(west(u),3),round(v-screen(0,west(u),0)[1],1))
  for u,v in [(842,355),(1016,342),(1250,323)]:
   b=(u-750)/f
   print("underside of cornice",u,round(eye+(oc-v)*z/f/(c+b*s),3))
  for u in [878,960,1080,1181]:
   b=(u-750)/f
   print('north',u,round(x+z*(b*c-s)/(c+b*s),3))
  for u,v in [(820,648),(981,589)]:
   b=(u-750)/f; d=f*eye/(v-oc);print('bench',round(x+d*(b*c-s),3),round(z-d*(c+b*s),3))
 return out
r=least_squares(residual,[1090,472,.31,6.64,23.7,1.64,9.21]+[v for _,_,k in obs for v in [k,2.32]])
residual(r.x,True)

# The reverse view is almost frontal. Compute the scale independently from
# each axis of INV 20022, using the jamb pixels 501 and 1028.
w,h=dims('064428')
for scale in [w/(846-682),h/(542-217)]:
 print('718 pier width',round((1028-501)*scale,3))

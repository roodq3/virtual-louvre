"""Local coordinates of the objects in the Guimard alcove in room 625.

The camera is inferred from architectural lines and three dimensions, not
from EXIF or a floor survey. The stand of the clock, the chair and the
harp do not enter the fit. Image at its original size, 1500 x 1310.
"""
from pathlib import Path
import csv
from io import StringIO
from statistics import median
from math import hypot, sqrt
import hashlib
import random
import sys

base = Path(__file__).resolve().parent

# Sight lines parallel to the principal axis. Endpoints are in original pixels.
lines = [
    ('左上檐口外线', 164, 0, 281, 137), ('左上檐口内线', 143, 0, 259, 131),
    ('窗格上缘', 104, 226, 153, 260), ('窗格下缘', 102, 332, 152, 358),
    ('右下墙裙', 1406, 947, 1473, 975), ('右下横档', 1407, 922, 1474, 948),
    ('右侧上檐', 1141, 1, 1081, 92), ('右侧镜下', 1423, 901, 1288, 854)
]

# Four edges per diagonal of the parquet cross immediately under the doors.
# The two families are assumed perpendicular, not necessarily at 45 degrees.
floor_lines = [
    [(586, 1147, 689, 1093), (596, 1177, 706, 1123),
     (720, 1094, 798, 1055), (740, 1103, 820, 1063)],
    [(631, 1065, 691, 1093), (676, 1053, 721, 1076),
     (798, 1116, 878, 1153), (794, 1144, 902, 1197)]
]

# The first two points are the ends of a long edge of OA 10480.
# Coordinates of corners refer to the visible slab, not to individual feet.
points = [
    ('山景漆板柜上沿远端', 1066, 840, 87.5, 'OA 10480'),
    ('山景漆板柜上沿近端', 1201, 904, 87.5, 'OA 10480'),
    ('山景漆板柜近端靠墙角', 1410, 912, 87.5, 'OA 10480'),
    ('座钟底座中心', 1220, 859, 87.5, 'OA 8937'),
    ('远椅左前足', 801, 1057, 0, 'OA 11164 / 11165'),
    ('远椅右前足', 977, 1133, 0, 'OA 11164 / 11165'),
    ('远椅右后足', 1035, 1071, 0, 'OA 11164 / 11165'),
    ('竖琴顶端', 534, 459, 174, 'E 2002 13 3'),
    ('远矮柜上沿左端', 366, 786, 95, 'OA 10477 / 10478'),
    ('远矮柜上沿右端', 578, 779, 95, 'OA 10477 / 10478'),
    ('近矮柜前部右角', 301, 1048, 95, 'OA 10477 / 10478'),
    ('后墙左折角', 523, 1010, 0, 'OA 12375'),
    ('后墙右折角', 911, 1010, 0, 'OA 12375'),
    ('左侧墙裙折角', 352, 1064, 0, 'OA 12375'),
    ('右侧墙裙折角', 1078, 1060, 0, 'OA 12375')
]


def rows(name):
    with (base/f'625-{name}.csv').open(encoding='utf-8-sig', newline='') as fp:
        return list(csv.DictReader(fp))


def corroborate(rng=None, height=315):
    """Independent sight lines in Eric Sander's cropped room panorama.

    The top cornice is cropped. Transfer the scale using the clear door
    width, 876–560 px in the front view and 560–381 px in this view.
    """
    def shift(x,n):
        return x+rng.uniform(-n,n) if rng else x
    cx=shift(471,2)
    lines2=[(872,338,949,360),(879,355,948,379),(158,284,103,295),
            (150,341,199,323),(789,276,871,290),(949,383,882,360),
            (798,295,893,317),(883,309,798,290)]
    cuts=[y+(cx-x)*(v-y)/(u-x) for x,y,u,v in lines2]
    cy=shift(median(rng.choices(cuts,k=len(cuts)) if rng else cuts),2)
    scale=shift(832,4)*shift(179,3)/(height*shift(316,4))
    eye=(shift(401,2)-cy)/scale
    def point(x,y,h):
        s=(eye-h)/(shift(y,2)-cy)
        return (shift(x,2)-cx)*s,s
    a,b,c=point(671,299,87.5),point(758,332,87.5),point(882,336,87.5)
    l,r=point(525,430,0),point(629,470,0)
    clock=point(763,307,87.5)
    def focal(p,q,length):
        return sqrt(length**2-(p[0]-q[0])**2)/abs(p[1]-q[1])
    def width(p,q,f):
        return hypot(p[0]-q[0],(p[1]-q[1])*f)
    f=focal(a,b,84)
    ceiling=focal(l,r,71)
    return [cy,eye,f,ceiling,width(l,r,f),width(a,b,ceiling),
            width(b,c,f),clock[1]*shift(112,2)]


def model(rng=None, back_height=315, use_floor=False):
    def perturb(n):
        return rng.uniform(-n, n) if rng else 0

    # Under the centred-door hypothesis the optical axis crosses its centre.
    cx = 719 + perturb(3)
    cuts = [v + (cx-u)*(y-v)/(x-u) for _,u,v,x,y in lines]
    cy = median(rng.choices(cuts, k=len(lines)) if rng else cuts) + perturb(4)
    bottom = 1010 + perturb(3)
    scale = (bottom - 178 - perturb(3)) / back_height
    eye = (bottom-cy)/scale
    offsets = []
    for label, u, v, h, inv in points:
        du = u+perturb(4)-cx
        dv = v+perturb(4)-cy
        # scale at the point relative to the unknown focal length.
        cm_per_pixel = (eye-h)/dv
        assert cm_per_pixel > 0
        offsets.append((du*cm_per_pixel, cm_per_pixel))
    (ax, a), (bx, b) = offsets[:2]
    if use_floor:
        # Project both line families to the horizon. With square pixels and
        # no pitch or roll, the two vanishing rays have zero dot product.
        def cut(line):
            x,y,u,v = (n+perturb(2) for n in line)
            return x-cx+(cy-y)*(u-x)/(v-y)
        left,right = [median(cut(l) for l in (
            rng.choices(group,k=len(group)) if rng else group))
            for group in floor_lines]
        assert left>0>right
        focal=sqrt(-left*right)
    else:
        # Fit the 84 cm edge in plan without forcing its angle.
        focal = sqrt(84**2-(ax-bx)**2)/(a-b)
    distance = focal/scale
    sites = [(x, distance-focal*s) for x,s in offsets]
    def separation(i,j):
        return hypot(sites[i][0]-sites[j][0],sites[i][1]-sites[j][1])
    depth = separation(1,2)
    # Clock top read separately. Does its independent 44 cm height agree?
    clock = (859-667+perturb(4))*offsets[3][1]
    # The chair's overall width is an upper bound, not a measurement
    # between the centres of the two front feet.
    max_focal=sqrt(71**2-(sites[4][0]-sites[5][0])**2)/abs(offsets[4][1]-offsets[5][1])
    return (cx,cy,eye,focal,distance,depth,clock,separation(11,12),separation(13,14),
            separation(4,5),separation(5,6),max_focal,separation(0,1)),sites


def measure():
    for key in ('cl010115975','291812'):
        source = next(r for r in rows('references') if r['编号']==key)
        data = (base/source['存放位置']).read_bytes()
        assert hashlib.sha256(data).hexdigest()==source['SHA-256']
    dimensions = {r['馆藏号']:r['尺寸'] for r in rows('audit')}
    assert dimensions['OA 10480']=='Hauteur 87,5 cm · Largeur 84 cm · Profondeur 40 cm'
    assert dimensions['OA 8937'].startswith('Hauteur 44 cm')
    assert dimensions['OA 12375'].startswith('Hauteur 315 cm')
    assert 'Hauteur 1,74 m' in dimensions['E 2002 13 3']
    for k in ('OA 10477','OA 10478'):
        assert dimensions[k].startswith('Hauteur 95 cm')
    for k in ('OA 11164','OA 11165'):
        assert dimensions[k]=='Hauteur 97 cm · Largeur 71 cm · Profondeur 73 cm'
    out=StringIO()
    writer=csv.writer(out,lineterminator='\n')
    writer.writerow(['焦距依据','后墙条件高度厘米','测点','馆藏号或候选组','原图X','原图Y','点高厘米',
                     '横距厘米','离后墙厘米','横距P05','横距P95','离后墙P05','离后墙P95'])
    checks=StringIO()
    report=csv.writer(checks,lineterminator='\n')
    report.writerow(['图号','焦距依据','后墙条件高度厘米','校验项','单位','原始读数推算值','P05','P95','参照','条件'])
    metrics=[
        ('主点横坐标','px','',''),('地平线','px','',''),('视点高','cm','',''),
        ('等效像距','px','',''),('视点至后墙','cm','',''),
        ('山景漆板柜近侧边','cm',40,'核对'),('座钟高','cm',44,'核对'),
        ('后墙横跨','cm','',''),('两墙裙折角间距','cm','',''),
        ('远椅两前足间距','cm',71,'不超过总宽'),('远椅右侧两足间距','cm',73,'不超过总深'),
        ('两前足间距允许的最大像距','px','','以总宽为限'),
        ('山景漆板柜可见长边','cm',84,'与总宽核对')]
    def pct(data):
        x=sorted(data)
        return [x[int((len(x)-1)*p)] for p in (.05,.95)]
    for height,use_floor in [(315,False),(300,False),(315,True),(300,True)]:
        method='正交拼花' if use_floor else '柜面长边'
        params,sites=model(back_height=height,use_floor=use_floor)
        # Pair the samples across methods by using one seed per trial.
        trials=[model(random.Random(625000+i),height,use_floor) for i in range(1200)]
        print(method,height)
        for k,(name,unit,ref,note) in enumerate(metrics):
            if k==12 and not use_floor:
                note='拟合值'
            readings=[round(x,2) for x in [params[k],*pct(t[0][k] for t in trials)]]
            report.writerow(['cl010115975',method,height,name,unit,*readings,ref,note])
            print(name,*readings)
        if height==315:
            assert abs(params[5]-40)<6 and abs(params[6]-44)<2
            assert (params[9]<71)==use_floor
            assert (params[12]<75)==use_floor
        for i,(label,u,v,h,inv) in enumerate(points):
            ranges=[q for axis in (0,1) for q in pct(t[1][i][axis] for t in trials)]
            writer.writerow([method,height,label,inv,u,v,h,*[round(x,2) or 0 for x in [*sites[i],*ranges]]])
    for height in (315,300):
        values=corroborate(height=height)
        trials=[corroborate(random.Random(812000+i),height) for i in range(1200)]
        print('291812',height)
        assert values[4]>71 and values[5]<84
        for k,j in enumerate((1,2,3,11,9,12,5,6)):
            name,unit,ref,note=metrics[j]
            method='前足间距上限' if j in (11,12) else '柜面长边'
            readings=[round(x,2) for x in [values[k],*pct(t[k] for t in trials)]]
            report.writerow(['291812',method,height,name,unit,*readings,ref,note])
            print(name,*readings)
    return out.getvalue(),checks.getvalue()


if __name__=='__main__':
    for name,text in zip(('projection','geometry-checks'),measure()):
        file=base/f'625-{name}.csv'
        if '--write' in sys.argv:
            file.write_text(text,encoding='utf-8-sig')
        assert file.read_text(encoding='utf-8-sig')==text

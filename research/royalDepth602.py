"""Historical room 602. Fitted furniture positions relative to the portrait.
Measurements use the full 2816 × 2112 original of Commons file 76112192.
No wall homography is applied to points in the room.
"""
from argparse import ArgumentParser
from hashlib import sha256
from itertools import product
from pathlib import Path
import re
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
from cressent604 import export, table
from royalWalls import bookcase

DIGEST = 'ca3eb625819c99e86610f1440a1ecb32e8ef8bc187a1cfb4f387b7d7278d36cf'
FOCAL = 2816*6.1/(.293*25.4)
audit = {r['馆藏号']:r for r in table('602-audit.csv')}
chairs = ' | '.join(f'OA 12179 {i}' for i in range(1,5))
offset = np.array([1490,770])
# Top left clockwise. Exclude the added crest. Right edge of the
# right-hand textile reaches the edge of the sensor near the bottom.
wall = [
    ('OA 5403',[(106,-72),(392,-97),(387,351),(98,343)]),
    ('INV 7492',[(456,-98),(789,-128),(786,345),(453,339)]),
    ('OAR 446',[(901,-148),(1313,-187),(1326,378),(884,364)]),
]


def metres(inv, axis):
    dims = audit[inv]['尺寸']
    key = axis + (' avec accessoire' if inv=='INV 7492' else '')
    value,unit = re.search(key + r' ([\d,]+) (cm|m)\b',dims).groups()
    return float(value.replace(',','.'))/(100 if unit=='cm' else 1)


def camera(focal):
    intrinsic = np.array([[focal,0,1408],[0,focal,1056],[0,0,1]])
    marks = np.array([pts for inv,pts in wall]).reshape(-1,2) + offset

    def projector(t):
        m = intrinsic @ Rotation.from_rotvec(t[:3]).as_matrix()

        def pixel(points):
            q = (np.array(points)-t[3:6]) @ m.T
            assert np.min(q[:,2])>0
            return q[:,:2]/q[:,2:]

        return pixel

    def residual(t):
        points = []
        for (inv,_),(x,y) in zip(wall, [t[6:8],(0,0),t[8:10]]):
            w = metres(inv,'Largeur' if inv=='INV 7492' else 'Longueur')
            h = metres(inv,'Hauteur')
            points.extend([(x,y+h,0),(x+w,y+h,0),(x+w,y,0),(x,y,0)])
        return (projector(t)(points)-marks).ravel()

    fit = least_squares(residual,[2.94,0,-1, 9,0.3,16, -3.14,0,3.14,0])
    assert fit.success and fit.x[5]>0
    return projector(fit.x), np.sqrt(np.mean(fit.fun**2)), fit.x


# Coordinates relative to a crop with top-left pixel (1490,770).
# C = crest, L/R = near feet, B = visible rear foot on the right.
# Cabinets use a front rectangle and the visible rear corner of their tops.
furniture = [
    ('左柜',bookcase,{'TL':(130,354),'TR':(292,361),'L':(137,489),'R':(283,496),'TRB':(313,358)},(-2,.32,0)),
    ('右柜',bookcase,{'TL':(970,375),'TR':(1231,386),'R':(1217,563)},(4.55,.32,0)),
    ('长椅','OA 12180',{'C':(610,361),'L':(475,519),'R':(676,527)},(1.22,.73,0)),
    ('外左椅',chairs,{'C':(111,353),'L':(67,504),'R':(151,507)},(-2.7,1.05,36)),
    ('内左椅',chairs,{'C':(410,361),'L':(327,509),'R':(404,514)},(-.35,.65,0)),
    ('内右椅',chairs,{'C':(873,376),'L':(789,539),'R':(889,546)},(2.93,.65,0)),
    ('外右椅',chairs,{'C':(1101,390),'L':(967,566),'R':(1033,583),'B':(1109,580)},(4.18,1.15,-40)),
]


def fit(project,inv,marks,seed,drop,inset):
    w,d,h = [metres(inv,k) for k in ['Largeur','Profondeur','Hauteur']]
    y = h-drop
    is_chair = inv.startswith('OA 12179')
    parallel = not is_chair
    feet = w/2-inset
    distance = d/2-inset
    pattern = {'TL':(-w/2,y,d/2),'TR':(w/2,y,d/2),'TRB':(w/2,y,-d/2),
               'C':(0,y,-d/2+.05),'L':(-feet,-drop,distance),
               'R':(feet,-drop,distance),'B':(feet,-drop,-d/2+.1)}
    model = np.array([pattern[k] for k in marks])
    points = np.array(list(marks.values())) + offset

    def coords(p):
        yaw = 0 if parallel else p[2]
        angle = np.deg2rad(yaw)
        z = p[1]+abs(w*np.sin(angle)/2)+abs(d*np.cos(angle)/2)
        return p[0],z,yaw

    def residual(p):
        x,z,yaw = coords(p)
        shifted = Rotation.from_euler('y',yaw,degrees=True).apply(model) + [x,0,z]
        return (project(shifted)-points).ravel()

    guess = [seed[0],max(.12,seed[1]-d/2),seed[2]]
    n = 2 if parallel else 3
    result = least_squares(residual,guess[:n],bounds=([-6,0,-80][:n],[6,2.5,80][:n]))
    assert result.success
    return *coords(result.x), np.sqrt(np.mean(result.fun**2)),result.x[1]


pedestals = 'OA 5056 | OA 5057 | OA 5059 | OA 5060'
figures = 'MR 3320 | MR 3322 | MR 3321 | MR 3317'
anchors = [
    (bookcase,1709,1183,'左柜','绿帘与波莫娜浮雕，浮雕附近较暗，柜门反光不确定'),
    (bookcase,2676,1220,'右柜','右侧卷饰与绿帘露出，中央门板被扶手椅挡住'),
    ('OA 12180',2085,1204,'长椅','中央靠背为褐色，椅面前沿下方可见三足'),
    (chairs,1602,1199,'外左椅','在左柜前方偏左，靠背上端与柜面有重叠'),
    (chairs,1876,1192,'内左椅','左柜与长椅之间，前足局部被展签挡住'),
    (chairs,2346,1213,'内右椅','长椅与右柜之间，下部横过围栏'),
    (chairs,2544,1233,'外右椅','斜向长椅，右柜中央大半被其椅背遮挡'),
    (figures,1722,1090,'左柜顶','卧像头部在右，屈膝处与挂毯花纹重叠，身份待核'),
    (figures,2585,1103,'右柜顶','卧像头部在左，下部有斜坡状座，身份待核'),
    ('OA 10492',503,1194,'窗下桌','四角人像支柱，底部交叉撑，桌面置矩形小箱'),
    ('OA 11852',507,1144,'窗下小箱','小箱无外腿，位于人像支柱桌中央，背光，箱面纹样待核'),
    ('OA 5441',955,1070,'两窗间高柜','高柜顶部凸起圆拱，双门有成对人物图案'),
    (pedestals,210,1226,'窗左高座','位于左缘高柜与窗间，顶部放置胸像，底部拱形开口'),
    (pedestals,779,1193,'高柜左高座','顶部翼状卷叶与盾形开光，底部有拱形开口'),
    (pedestals,1071,1181,'高柜右高座','高座上宽下窄，前方有围栏，胸像背光'),
]


def run(write,photo):
    if photo:
        assert sha256(photo.read_bytes()).hexdigest()==DIGEST
    evidence = [['位置','实景','原图SHA256','中心像素','百分比','候选编号','候选ARK','识别依据']]
    for ids,x,y,name,note in anchors:
        ark = ' | '.join(audit[inv]['ARK'] for inv in ids.split(' | '))
        assert 0<x<2816 and 0<y<2112
        evidence.append([name,'https://commons.wikimedia.org/?curid=76112192',DIGEST,
                         f'{x},{y}',f'{100*x/2816:.3f},{100*y/2112:.3f}',ids,ark,note])
    export('602-details.csv',evidence,write)
    optics = {k:camera(FOCAL*k) for k in [1.,.97,1.03]}
    _,error,t = optics[1.]
    assert 7 < error < 8 and t[5]>16
    rows = [['陈设','候选编号','原图像素','标称横坐标米','标称纵深米','标称转角度','投影均方根差像素',
             '横坐标下限米','横坐标上限米','纵深下限米','纵深上限米','转角下限度','转角上限度',
             '触及后墙约束的次数','触及纵深上限的次数','试算次数']]
    for label,group,marks,seed in furniture:
        variants = list(product(group.split(' | '),optics,[1.30,1.25,1.35],[.055,.035,.075]))
        results = np.array([fit(optics[k][0],inv,marks,seed,drop,inset)
                            for inv,k,drop,inset in variants])
        typical = np.median([r for v,r in zip(variants,results) if v[1:]==(1.,1.30,.055)],axis=0)
        bounds = [a for column in results[:,:3].T for a in [min(column),max(column)]]
        assert (results[:,1]>0).all() and typical[3]<6.
        if label=='外右椅':
            assert -55 < typical[2] < -30
        if label=='外左椅':
            assert 15 < typical[2] < 45
        pixels = ' | '.join(f'{k} {x+1490},{y+770}' for k,(x,y) in marks.items())
        rows.append([label,group,pixels,*(f'{v:.3f}' for v in [*typical[:4],*bounds]),
                     int(sum(results[:,4]<.001)),int(sum(results[:,4]>2.499)),len(variants)])
    export('602-depth.csv',rows,write)
    print(f'602: nominal focal {FOCAL:.2f} px, wall residual {error:.2f} px, relative eye {t[3:6].round(3)}')
    print(len(anchors),'points,',len(furniture),'footprints,',sum(r[-1] for r in rows[1:]),'fits')


if __name__=='__main__':
    parser = ArgumentParser()
    parser.add_argument('--photo',type=Path)
    parser.add_argument('--write',action='store_true')
    args = parser.parse_args()
    if args.write and not args.photo:
        parser.error('supply the full-resolution Commons file')
    run(args.write,args.photo)

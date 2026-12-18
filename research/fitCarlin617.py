"""Carlin chamber, projection into three room photographs and the outer aperture.
Origin below the centre of the rear tapestry. Coordinates increase to the
right, up and toward the viewing window. All dimensions in metres.
"""
import argparse
from fitLouisXV614 import rotation
import numpy as np
from scipy.optimize import least_squares
from fitLeleu617 import focus, export

photos = ['80289021', '80288992', '61657491', '80288946']


def targets(p):
    (height, x, z, left, right, xl, xr, base, ldesk, desk,
     tx, tz, jx, jz, sx, sz, offset, width, depth, lip, angle, cwidth, vh, ch, lift, jamb, side, first, span, soffit, step, drawer, side_depth, by, cpos, last, alcove) = p[24:]
    # OA 9390, OA 11294
    yield '挂毯左下', (-1.34, height, 0), [(581,428)], 3
    yield '挂毯右下', (1.34, height, 0), [None,(490,446),(489,347),(214,435)], 3
    yield '挂毯右上', (1.34, height+3.29, 0), [None,None,None,(219,121)], 4
    yield '斗柜左前', (x-.5625,.865,z), [(705,450),(151,486),(118,383)], 4
    yield '斗柜右前', (x+.5625,.865,z), [None,(380,464),(369,367),(151,438)], 4
    yield '斗柜左后', (x-.5625,.865,z-.424), [(726,431),(150,470),(119,364)], 5
    yield '斗柜右后', (x+.5625,.865,z-.424), [None,(362,449),(351,349)], 5
    yield '大瓶下沿', (x,.865,z-.212), [(838,447),(268,464)], 3
    yield '大瓶盖', (x,vh,z-.212), [(850,299),(265,335)], 6
    # OA 11353 and OA 11354, including their gilded square bases
    yield '左蓝瓶顶', (xl,1.295+.813,base), [(541,194)], 4
    yield '左蓝瓶下', (xl,1.295,base), [(534,341)], 4
    yield '右蓝瓶顶', (xr,1.295+.813,base), [None,(528,229),(537,109),(242,313)], 4
    yield '右蓝瓶下', (xr,1.295,base), [None,(528,364),(535,260),(240,388)], 4
    yield '左墙角', (left,1.55,0), [(488,None)], 10
    yield '右墙角', (right,1.55,0), [None,(572,None),(580,None)], 15
    # OA 11295 and OA 10483
    yield '左柜远端脚', (left+.49,.01,ldesk+.005), [(445,655)], 12
    yield '左柜近端', (left+.265,.985,ldesk+.995), [(255,464)], 7
    yield '左柜远端', (left+.265,.982,ldesk+.05), [(397,434)], 7
    yield '左柜后角', (left,.985,ldesk+.995), [(204,453)], 7
    yield '右柜远端', (right-.44,ch,desk), [None,(636,387),(655,283)], 5
    yield '右柜近端', (right-.44,ch,desk+1.09), [None,(789,408),(828,307)], 5
    yield '右柜后角', (right,ch,desk+1.09), [None,(884,393),(943,288)], 5
    yield '右柜远端脚', (right-.4,0,desk+.04), [None,(645,655),(656,550),(285,530)], 9
    yield '顶钟', (right-.19,2.045,desk+.572), [None,(766,199),(809,78)], 6
    # V6205 and OA 11298
    def jewel(x,y,z):
        return (jx+x*np.cos(angle)-z*np.sin(angle), y, jz+x*np.sin(angle)+z*np.cos(angle))
    yield '珠宝箱左前', jewel(-cwidth/2,.95,.122), [None,(407,469),(420,387),(161,439)], 5
    yield '珠宝箱右前', jewel(cwidth/2,.95,.122), [None,(511,472),(539,388),(211,438)], 5
    yield '珠宝箱脚', jewel(.244,0,.143), [None,(517,699),(546,637),(214,542)], 9
    yield '小写字桌左前', (sx-.2225,.774,sz), [(579,502),(78,563),(31,473)], 5
    yield '小写字桌右前', (sx+.2225,.774,sz), [(697,519),(210,548),(180,451)], 5
    yield '小写字桌左后', (sx-.2225,.774,sz-.293), [(602,484),(82,542),(41,448)], 6
    yield '小写字桌左前脚', (sx-.203,.01,sz-.024), [None,None,(53,657)], 14
    yield '路易十五', (sx,.974+lift,sz-.146), [(646,440),(141,483),(97,380)], 5
    # OA 10658. Image of the centre, and approximate screen extrema.
    yield '茶桌中心', (tx,.817,tz), [(697,642),(360,631),(341,542),(140,471)], 6
    yield '茶桌底座', (tx,.125,tz), [None,None,None,(141,552)], 7
    # The frame opposite the principal axis, glass, and cabinet 1 are
    # three distinct planes. Long axis of the commode points toward +z.
    def hall(point,u,v,w=4):
        return point, [None,None,None,(u,v)], w
    yield '一号柜左上', *hall((side,soffit,first),539,113)
    yield '一号柜右上', *hall((side,soffit,first+span),824,16)
    yield '一号柜左下', *hall((side,step,first),537,601)
    yield '一号柜右下', *hall((side,step,first+span),818,700)
    yield '一号柜左墙脚', *hall((side,0,first),537,621,5)
    yield '过道东南角', *hall((side,0,depth),492,609,4)
    yield '斗柜一左脚', *hall((drawer,step,side_depth+.03),611,609)
    yield '斗柜一右脚', *hall((drawer,step,side_depth+1.10),769,665)
    yield '斗柜一左角', *hall((drawer,step+.87,side_depth),604,470)
    yield '斗柜一右角', *hall((drawer,step+.87,side_depth+1.13),775,487)
    yield '斗柜一后角', *hall((drawer+.50,step+.87,side_depth+1.13),818,477,6)
    yield '气压表顶', *hall((side+alcove-.045,by+1,cpos),733,195)
    yield '气压表尾', *hall((side+alcove-.045,by,cpos),729,368)
    yield '南门边线', *hall((side,soffit,first+span+last),852,None,12)
    # The oblique photograph looks through the front wall at the displays.
    yield '洞口左下', (offset-width/2,0,depth), [None,None,None,(97,700)], 5
    yield '洞口右下', (offset+width/2,0,depth), [None,None,None,(363,635)], 5
    yield '洞口右上', (offset+width/2,lip,depth), [None,None,None,(363,74)], 5
    yield '洞口左上', (offset-width/2,lip,depth), [None,None,None,(96,4)], 6
    yield '里口下', (offset+width/2,0,depth-jamb), [None,None,None,(301,603)], 4
    yield '里口上', (offset+width/2,lip,depth-jamb), [None,None,None,(303,108)], 4


def markers(p, f):
    matrices = [rotation(*p[i+3:i+6]) for i in range(0,24,6)]
    for name, point, uu, uncertainty in targets(p):
        for i, obs in enumerate(uu):
            if obs:
                u,v,w = matrices[i] @ (point-p[i*6:i*6+3])
                a = np.array([480+f*u/w,360+f*v/w])
                b = np.array([np.nan if t is None else t for t in obs])
                yield photos[i],name,point,b,a-b,uncertainty
    x, z = p[34:36]
    angles = np.linspace(0,2*np.pi,300)
    disk = np.array([x+.4*np.cos(angles), np.full_like(angles,.817), z+.4*np.sin(angles)])
    for i, obs in enumerate([(517,895,573,None),(194,515,575,696),(163,519,484,607),(96,199,465,481)]):
        camera = p[i*6:i*6+6]
        uvw = rotation(*camera[3:]) @ (disk-camera[:3,None])
        u,v = np.array([[480],[360]])+f*uvw[:2]/uvw[2]
        for tag,b,a in zip(['左','右','上','下'],obs,[min(u),max(u),min(v),max(v)]):
            if b is None or (i==3 and tag=='左'):
                continue
            j=0 if tag in '左右' else 1
            pix=np.full(2,np.nan)
            delta=pix.copy()
            pix[j],delta[j]=b,a-b
            yield photos[i],'茶桌'+tag+'缘',(x,.817,z),pix,delta,6


def loss(p,f):
    for *_,err,weight in markers(p,f):
        yield from err[np.isfinite(err)]/weight
    for i in range(4):
        yield p[6*i+5]/.036
    for i,value,err in [(26,.535,.044),(31,.24,.051),(39,1.05,.38),(42,3.97,.66),(40,0,.16),(44,.42,.22),(45,.444,.038),(46,1.53,.1),(47,1.325,.044),(48,.024,.014)]:
        yield (p[i]-value)/err
    yield (p[50]+p[60]-p[55]-.645)/.10
    yield (p[51]+p[52]*.5-p[58])/.09
    yield (p[56]+.565-p[58])/.09
    yield (p[53]-p[43])/.18
    yield min(0, p[26]-.424)/.002
    yield (p[29]-p[27]-.30)/.115
    yield (p[28]-p[30]-.30)/.115


def solve(f=focus):
    p = [.1,1.65,4.1,-.4,-.13,0, -.1,1.7,4.1,.3,-.1,0,
         -.1,1.65,3.8,.3,-.3,0, -.8,1.64,8.1,.69,0,0,
         .825,0,.45,-2.,2.,-1.68,1.68,.25,1.15,1.14,
         0,2.1,.77,1.23,-.88,1.1,0,1.56,3.75,3.65,.35,.44,1.53,1.32,.024,.77,1.78,4.60,2.00,3.21,.13,2.04,4.91,1.53,5.55,.21,.91]
    out=least_squares(lambda p: list(loss(p,f)),p,loss='soft_l1',max_nfev=200)
    assert out.success
    return out.x


def main(write):
    readings = [['照片', '标志', '横米', '高米', '离墙米', '横像素', '纵像素', '横残差', '纵残差', '像素权重分母']]
    results = [['像距像素', '室宽米', '挂毯下沿高米', '左柜起点米', '右柜起点米', '茶桌横米', '茶桌离墙米',
                '观察口宽米', '观察口高米', '外沿深米', '里口深米', '过道南墙横米', '柜一起点米',
                '柜一宽米', '柜一底板高米', '柜一上沿高米', '柜一宽高比', '2014等比宽米',
                '单轴中位绝对差像素', '最大单轴绝对差像素', '柜一最大单轴绝对差像素']]
    poses = [['照片', '横米', '高米', '离墙米', '方位弧度', '仰角弧度', '滚转弧度']]
    def nums(values):
        return ['' if np.isnan(a) else round(float(a), 4) for a in values]

    for multiplier in [.94, 1, 1.06]:
        f = focus * multiplier
        p = solve(f)
        errors = []
        cabinet = []
        for name, label, point, read, delta, weight in markers(p, f):
            good = np.abs(delta[np.isfinite(delta)])
            errors.extend(good)
            if name == photos[3] and label.startswith(('一号柜', '斗柜一', '气压表')):
                cabinet.extend(good)
            if multiplier == 1:
                readings.append([name, label, *nums(point), *nums(read), *nums(delta), weight])
        if multiplier == 1:
            for i, name in enumerate(photos):
                poses.append([name, *nums(p[6*i:6*i+6])])
        # The 2014 front view is a cross-check only. Its left glass face
        # widens from 264 to 274 pixels as it approaches the floor.
        glass_height = p[53] - p[54]
        aspect = (264 + 274) / (2 * 436)
        line = [f, p[28]-p[27], p[24], p[32], p[33], p[34], p[35],
                p[41], p[43], p[42], p[42]-p[49], p[50], p[51], p[52],
                p[54], p[53], p[52]/glass_height, aspect*glass_height,
                np.median(errors), max(errors), max(cabinet)]
        results.append(nums(line))
        print(results[-1], flush=True)
    print(len(readings)-1, 'observations')
    export('carlin', readings, write)
    export('carlin-poses', poses, write)
    export('carlin-focus', results, write)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    main(parser.parse_args().write)


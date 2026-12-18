"""Single-view fit for the west wall of the Salle Piranèse.
Local x is northward from the southwest corner, z points east.
"""
import numpy as np
from scipy.optimize import least_squares
from fitPiranesi616 import F, project, rectangle, write_or_check, unproject


def controls(p):
    a,b,c,d,e,f,w,h,m,width,high = p[7:]
    # Pixel readings from Commons 80288766, offset 248 px down.
    yield '西南角檐下', [0,h,0], [39,33], 9
    yield '西北角檐下', [w,h,0], [863,127], 4
    yield '门框南端', [m-width/2,high,.05], [385,305], 3
    yield '门框北端', [m+width/2,high,.05], [611,318], 3
    for label, centre, broad, tall, depth, left, right, y in [
        ('分格柜一', a, .777, 1.02, .493, 112, 204, 570),
        ('分格柜二', b, .777, 1.02, .493, 249, 337, 568),
        ('OA 5453', c, .86, 1.132, .40, 660, 736, 550),
        ('OA 5454', d, .86, 1.145, .40, 758, 833, 549),
    ]:
        yield label+'南端',[centre-broad/2,tall,depth],[left,y],4
        yield label+'北端',[centre+broad/2,tall,depth],[right,y],4
    yield '分格柜一北足',[a+.355,0,.45],[199,676],4
    yield '分格柜二南足',[b-.355,0,.45],[254,675],4
    yield '门旁灰斑柱头',[e,2.52,.30],[386,406],6
    yield '门旁深色柱头',[f,2.51,.30],[619,412],6
    yield '门旁灰斑柱脚',[e,0,.30],[373,673],6


def residuals(p):
    for label,point,xy,sigma in controls(p):
        yield from (project(p,point)-xy-[0,248])/sigma
    yield (p[1]-1.60)/.18
    yield p[5]/.018
    yield (p[6]-F)/35
    for value,target,scale in zip(p[-5:],[8.108,5.925,4.05,2.23,3.58],[.22,.22,.40,.3,.3]):
        yield (value-target)/scale


def fit():
    p=[2,1.55,14,.41,.07,0,F,1.02,2.2,6,7.14,3.1,5.3,8.108,5.925,4.05,2.23,3.58]
    return least_squares(lambda p:list(residuals(p)),p).x



def rim(camera, pixel, elevation):
    # Intersect the viewing ray with the horizontal plane through the lip.
    ray = unproject(camera, pixel, 0) - camera[:3]
    return camera[:3] + ray * ((elevation-camera[1])/ray[1])


def analyse(p, east):
    results=[['标志','沿墙向北米','离地米','离西墙米','读数横','读数纵','横向差像素','纵向差像素']]
    for label,point,xy,sigma in controls(p):
        uv=np.array(xy)+[0,248]
        results.append([label,*point,*uv,*(project(p,point)-uv)])
    print('Wall, cornice, door centre, width, lintel',p[-5:].round(3))
    print('Cabinet centres from south',p[7:11].round(3))
    residual=np.linalg.norm(np.array([row[-2:] for row in results[1:]]),axis=1)
    print(len(residual),'marks. Reprojection RMS %.2f px, maximum %.2f px' %
          (np.sqrt(np.mean(residual**2)),residual.max()))
    assert residual.max()<7.5
    secondary=[['候选号','照片','边框左上右下','假定离墙米','中心向北米','中心离地米',
                '测算宽米','测算高米','馆藏宽米','馆藏高米','宽差米','高差米']]
    for name,box,width,height,depth in [
        ('MNE 576',[207,585,249,657],.38,.635,.065),
        ('MNE 575',[727,619,756,674],.325,.60,.09),
    ]:
        rect=rectangle(p,box,depth)
        secondary.append([name,'80288766',' '.join(map(str,box)),depth,*rect,width,height,
                          rect[2]-width,rect[3]-height])
        print(name,rect.round(3))
    # The scale of the diagram, a possible extra base, lens distortion
    # and tilt of the viewing rays are all uncertain. Do not average the
    # result into the navigation mesh.
    length=[['假定附加底座米','烛台至西墙米','烛台至东墙米','两段和米','与导览图之差米',
             'A片离北墙米','B片离北墙米','B片预期足部纵像素','B片足部差像素']]
    for extra in [0.,.05,.10,.15,.20]:
        west_rim=rim(p,[1315,412],3.53+extra)
        east_rim=rim(east,[572,399],3.53+extra)
        foot=project(east,[east_rim[0],extra,east_rim[2]])[1]
        total=west_rim[2]+east_rim[2]
        length.append([extra,west_rim[2],east_rim[2],total,total-14.69,
                       p[-5]-west_rim[0],east_rim[0],foot,foot-1095])
    print('Range from two rays to LL 10 %.2f - %.2f m, plan 14.69 m' %
          (length[-1][3],length[1][3]))
    return {'west':results,'west-reliefs':secondary,'length':length}


if __name__=='__main__':
    import argparse
    from fitPiranesi616 import fit as fit_east
    from piranesi616 import read
    parser=argparse.ArgumentParser()
    parser.add_argument('--write',action='store_true')
    opt=parser.parse_args()
    records={r['馆藏号']:r['尺寸'] for r in read('audit')}
    for key,dimensions in [('OA 5448',['77,7','102','49,3']), ('OA 5449',['77,7','102','49,3']),
                           ('OA 5453',['86','113,2','40']), ('OA 5454',['86','114,5','40']),
                           ('MNE 575',['32,5','60','9']), ('MNE 576',['38','63,5','6,5']),
                           ('LL 10',['353','120','112'])]:
        assert all(' '+v+' cm' in records[key] for v in dimensions), key
    for key,table in analyse(fit(),fit_east()).items():
        write_or_check(key,table,opt.write)


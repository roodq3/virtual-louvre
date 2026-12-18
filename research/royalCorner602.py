"""Independent checks in the left part of Commons 76112192.
Fit on the portrait wall alone and keep furniture dimensions for validation.
"""
from argparse import ArgumentParser
import numpy as np
from scipy.spatial.transform import Rotation
from royalDepth602 import FOCAL, camera, metres, export, table

# Plane (portrait, adjacent wall, or offset from adjacent wall), axis,
# first and second marks. Long distances are not transferred between planes.
samples = [
    ('外框上沿','肖像墙',0,0,(1356,880),(1538,871)),
    ('门内上沿','肖像墙',0,0,(1379,904),(1518,897)),
    ('门内右缘','肖像墙',0,1,(1518,897),(1514,1218)),
    ('墙角到檐口下缘','肖像墙',0,1,(1361,607),(1355,1234)),
    ('近转角窗','窗墙',0,2,(1108,1060),(1306,1060)),
    ('近桌窗','窗墙',0,2,(305,1060),(668,1060)),
    ('OA 5441 拱顶至底座','高柜正面',.548,1,(961,885),(958,1272)),
    ('OA 5441 两门总宽','高柜正面',.548,2,(880,944),(1034,950)),
    ('OA 10492 桌面','桌前缘',.37,2,(441,1187),(616,1179)),
    ('OA 10492 左腿处','桌前缘',.37,1,(446,1187),(447,1317)),
    ('OA 11852 箱面','箱前缘',.22,2,(474,1111),(554,1108)),
    ('OA 11852 箱高','箱前缘',.22,1,(553,1109),(553,1175)),
]
references = {
    '高柜正面':'OA 5441',
    '桌前缘':'OA 10492',
    '箱前缘':'OA 11852',
}


def backproject(focal):
    _,_,t = camera(focal)
    k = np.array([[focal,0,1408],[0,focal,1056],[0,0,1]])
    rays = np.linalg.inv(k @ Rotation.from_rotvec(t[:3]).as_matrix())
    eye = t[3:6]

    def intersection(pt,axis,val):
        v = rays @ np.array([*pt,1.])
        return eye + v*((val-eye[axis])/v[axis])

    return intersection,eye


def run(write):
    variants = []
    for scale in [1.,.97,1.03]:
        ray,eye = backproject(FOCAL*scale)
        for anchor in [(1357,925),(1361,607),(1355,1234)]:
            lateral = ray(anchor,2,0)[0]
            for gap in [0,-.1,.1]:
                values = []
                for _,plane,front,axis,a,b in samples:
                    delta = gap if plane in references else 0
                    def locate(pt):
                        return ray(pt,2,0) if plane=='肖像墙' else ray(pt,0,lateral+front+delta)
                    left,right=locate(a),locate(b)
                    values.append([abs(right[axis]-left[axis]),*((left+right)/2)])
                variants.append(values)
    matrix = np.array(variants)
    rows = [['部位','参照平面','正面偏移米','起点像素','终点像素','估计跨度米','跨度下限米','跨度上限米',
             '跨度中点横向米','跨度中点高度米','跨度中点纵深米','档案参考米','相差厘米']]
    for i,(label,plane,front,axis,a,b) in enumerate(samples):
        length,x,y,z = matrix[0,i]
        trial = matrix[:,i,0]
        ref = None
        if plane in references:
            ref = metres(references[plane],'Hauteur' if axis==1 else 'Largeur')
        rows.append([label,plane,front,str(a),str(b),
                     *(f'{v:.3f}' for v in [length,min(trial),max(trial),x,y,z]),
                     f'{ref:.3f}' if ref else '',f'{100*(length-ref):.1f}' if ref else ''])
    gaps=[p for p in table('601-622-passages.csv') if '602' in [p['起点厅'],p['终点厅']]]
    assert len(gaps)==4 and sorted(float(p['平面图开口估计米']) for p in gaps)==[2.47,2.47,2.86,2.86]
    assert 1.3<matrix[0,1,0]<matrix[0,0,0]<2.1
    assert matrix[0,4,3]<matrix[0,6,3]<matrix[0,5,3]
    assert abs(matrix[0,5,3]-matrix[0,8,3])<.2
    export('602-corner.csv',rows,write)
    print(len(rows)-1,'comparisons,',len(variants),'trials,',len(gaps),'passages')


if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--write',action='store_true')
    run(parser.parse_args().write)

"""Check the two candelabra against the scale of the bronze in view C.
The south wall is perpendicular to the reconstructed east wall. Report
sensitivity to the assumed axis-to-wall distance, not survey accuracy.
"""
import argparse
import numpy as np
from fitPiranesi616 import fit, rotation, write_or_check
from piranesi616 import read

# Tangopaso 80288884 (1920 x 1440), pixel coordinates at the top and foot.
# The right-hand vase is partly hidden by the bronze Mars in the foreground.
marks = [
    ('东烛台', 'MR 975', (762,539), (762,812), .46, 2.29),
    ('安提诺乌斯', 'MR 3325', (783,588), (793,818), .49, 1.80),
    ('西烛台', 'LL 33', (864,575), (864,822), .46, 1.86),
    ('红瓶', 'MR 2881', (1084,636), (1084,741), .53, .71),
    ('绿瓶', 'MR 2882', (1436,624), (1436,751), .53, .68),
    ('祭坛', 'MNE 477', (993,677), (993,794), .21, .825),
    ('坐姿狮鹫', 'MNE 561', (1002,583), (1002,668), .13, .62),
]


def south(p):
    camera = p[7:14]
    wall = p[18]

    def at(pixel, inset):
        ray = rotation(*camera[3:6]).T @ np.r_[np.array(pixel)-[960,720], camera[6]]
        return camera[:3]+ray*((wall-inset-camera[0])/ray[0])

    results = [['名称','候选号','读数顶横','顶纵','底横','底纵','假定离南墙米','中轴距东墙米',
                '底离地米','顶离地米','推算高米','馆藏高米','高差米','离墙减十厘米时高米',
                '离墙加十厘米时高米']]
    records = {r['馆藏号']:r['尺寸'] for r in read('audit')}
    for label, name, top, base, inset, tall in marks:
        a,b = at(top,inset), at(base,inset)
        def height(offset):
            return at(top,inset+offset)[1]-at(base,inset+offset)[1]
        estimate = height(0)
        unit, factor = ('m',1) if name == 'MR 3325' else ('cm',100)
        size = f'{tall*factor:g}'.replace('.',',')
        assert 'Hauteur '+size+' '+unit in records[name]
        results.append([label,name,*top,*base,inset,(a[2]+b[2])/2,b[1],a[1],estimate,tall,
                        estimate-tall,height(-.1),height(.1)])
        print(name, 'height %.3f m, signed difference %.3f m' % (estimate,estimate-tall))
    assert max(abs(row[12]) for row in results[1:]) < .08
    assert results[1][-1] > 2.15 and results[3][-2] < 1.95
    assert '229 cm' in records['LL 34']
    left = at((1175,442),0)
    right = at((1413,398),0)
    print('South door, upper corners, X east to west, Y height')
    print(left[[2,1]].round(3),right[[2,1]].round(3))
    return results


if __name__=='__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write',action='store_true')
    opts = parser.parse_args()
    write_or_check('south', south(fit()), opts.write)


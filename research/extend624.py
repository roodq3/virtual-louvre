"""Back-project the textile hem and two cropped objects in Louvre image 291811.

Coordinates and assumptions match table624. The last two heights are
conditional candidates, not accession assignments. Units are cm.
"""
import csv
from io import StringIO
import sys
import numpy as np
from table624 import base, read, solve, reconstruction, points


def project():
    h = solve(np.array([list(r.values()) for r in read('matched')], float))
    cx = 501
    _, _, heights, (f, vx, hy) = reconstruction(h, cx, 250, rim=1.5)
    sn = (vx-cx)/np.hypot(f, vx-cx)
    cs = f/np.hypot(f, vx-cx)

    def on_plane(u, v, height):
        scale = (heights.mean()-height)/(v-hy)
        return np.array([(u-cx)*cs-sn*f, (u-cx)*sn+cs*f])*scale

    # Correct the perspective ellipse centre as in table624.
    origin = on_plane(*points[0], 1.5)
    depth = (heights.mean()-1.5)*f/(points[0, 1]-hy)
    origin *= .5+.5*np.sqrt(1.+4*(12.5/depth)**2)
    out = StringIO()
    writer = csv.writer(out, lineterminator='\n')
    writer.writerow(['图号','测点','横像素','纵像素','相对桌面高厘米','横向厘米','纵向厘米'])
    for name, edge in [('挂毯左下',0),('挂毯中下',239.5),('挂毯右下',479)]:
        u, v, t = h@[edge,285,1]
        x, z = on_plane(u/t, v/t, 12.5) - origin
        writer.writerow([291811,name,*np.round([u/t,v/t,12.5,x,z],2)])
    for name, u, v, heights_cm in [('近处瓶塞中点',347,402,[27,28,29]),('近处松果钮',875,401,[35,40,43])]:
        for height in heights_cm:
            x, z = on_plane(u, v, height)-origin
            writer.writerow([291811,name,u,v,height,round(x,2),round(z,2)])
    return out.getvalue()


if __name__ == '__main__':
    result = project()
    p = base/'624-extensions.csv'
    if '--write' in sys.argv:
        p.write_text(result,encoding='utf-8-sig')
    assert result == p.read_text(encoding='utf-8-sig')
    print(result)

"""Recover relative positions in the entrance photograph. Requires scipy.

Image _MG_7439.jpg, reduced to 1100 x 733. The coordinates below are in
pixels. The EXIF gives a 28mm lens on an EOS 6D. Allow for cropping and
vertical correction. Distances relative to the camera are in metres.
"""
from math import sin, cos, atan
from scipy.optimize import least_squares

def residuals(v, eye):
    f, horizon, yaw, x, z, length, width, h, head, lion, base, shelf = v
    errors = [(f - 1100 * 28 / 36) / 75, (horizon-399)/28, (width-.93)/.19,
              (h-.88)/.09, (base-1.3)/.1, (shelf-.884)/.08]
    def sample(a,b,y,u,v,sigma):
        depth = a*cos(yaw) - b*sin(yaw)
        errors.extend([(550 + f*(a*sin(yaw)+b*cos(yaw))/depth-u)/sigma,
                       (horizon + f*(eye-y)/depth-v)/sigma])
    for u, v, a, b, y in [
        (185,663,0,0,.02), (286,685,0,1,.02), (689,544,1,1,.02),
        (185,525,0,0,h), (295,536,0,1,h), (695,467,1,1,h)]:
        sample(x+a*length, z+b*width, y, u, v, 5)
    sample(x+head,z+width/2,base,392,445,3)
    sample(x+head,z+width/2,base+.255,392,411,3)
    sample(x+lion,z+width/2,shelf,629,474,4)
    sample(x+lion,z+width/2,shelf+.315,629,445,4)
    return errors

if __name__=='__main__':
    for eye in (1.50,1.58,1.65):
        r = least_squares(residuals, [880,400,.57,3,-4,6,.9,.84,1.2,5,1.25,.88],args=(eye,))
        print('Eye',eye,'m, horizontal field',round(2*atan(550/r.x[0])*57.296,1))
        print('f, horizon, angle, x, z, length, width, h, head, lion, base, shelf')
        print(r.x.round(3))

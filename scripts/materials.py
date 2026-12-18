"""Procedural seamless chevron oak, plaster and gilt moulding textures."""
import numpy as np
from PIL import Image
from pathlib import Path
dst=Path(__file__).resolve().parents[1]/'public/textures'
dst.mkdir(exist_ok=True,parents=True)
rng=np.random.default_rng(711)
def noise(a,b,shape):
    ar=rng.standard_normal((a,b)).astype('f')
    return np.asarray(Image.fromarray(ar).resize(shape[::-1],Image.Resampling.BICUBIC))
def write(name,arr):
    Image.fromarray(np.clip(arr,0,255).astype(np.uint8)).save(dst/(name+'.jpg'),quality=94,subsampling=0)
def plaster():
    s=(1024,)*2
    v=sum(noise(k,k,s)*w for k,w in ((8,2.3),(20,3),(60,2.2),(128,1.8),(350,2),(1024,5)))
    write('plaster',191+v)
def wood():
    # 8 lanes of 1 m, 32 cuts per lane
    n=2048
    y,x=np.indices((n,n),dtype='f')
    a=x/256
    slope=np.where((a%2)<1,1,-1)
    along=np.where(slope==1,a%1,1-a%1)
    pos=(y/256-along)*4
    b=np.floor(pos)%32
    idx=(b*8+np.floor(a)).astype(int)%256
    def board():return rng.standard_normal(256).astype('f')[idx]
    u=(along+pos%1*.125)
    v=pos%1
    def grain(fx,fy):
        # sample noise in board coordinates
        ar=rng.standard_normal((256,fy+1,fx+1)).astype('f')
        xi=u*fx*.88
        yi=v*fy*.999
        i=xi.astype(int);j=yi.astype(int)
        p=xi-i;q=yi-j
        return (ar[idx,j,i]*(1-p)+ar[idx,j,i+1]*p)*(1-q)+(ar[idx,j+1,i]*(1-p)+ar[idx,j+1,i+1]*p)*q
    lines=grain(4,7)
    g= v+.08*np.sin(u*4+board()*5)+.15*u*board()+.018*lines
    rings=np.sin(72*g+9*np.sin(4*g+board())+2*grain(3,4))
    seams=np.minimum.reduce([a%1,1-a%1,v/4,(1-v)/4])
    value=board()*12+lines*3+grain(2,42)*8+grain(21,66)*6+grain(48,5)*2+grain(5,18)*5+grain(2,2)*6+rings*3.2+noise(n,n,(n,n))*5+slope*6
    value+=np.where(seams<.0023,-53,np.where(seams<.006,8,0))
    write('oak',np.stack([195+value,143+value*1.05,94+value*.97],axis=-1))
def gilding():
    y,x=np.indices((384,768))/384
    a=np.sin(2*np.pi*x*5)
    s=np.cos(2*np.pi*x*5)
    def ridge(center,width,height):return height*np.exp(-((y-center)/width)**2)
    h=ridge(.07,.034,.05)+ridge(.15,.011,.025)+ridge(.32,.09,.07)+ridge(.5,.025,.018)+ridge(.76,.085,.14)+ridge(.9,.013,.025)+ridge(.96,.022,.038)
    h+=ridge(.205,.025,.035)*np.maximum(0,np.sin(2*np.pi*x*18))
    h+=ridge(.77,.095,.055)*np.sin(2*np.pi*x*7+np.sin((y-.75)*18)*1.8)
    h+=ridge(.375+a*.063,.011,.016)+ridge(.375-a*.065,.015,.012)
    h+=ridge(.35,.077,.02)*s
    for i in range(4):
        h+=ridge(.32+i*.026,.006,.013)*np.maximum(np.sin(2*np.pi*x*10+y*21+i*.6),0)
    h+=noise(128,320,x.shape)*.00095
    b,c=np.gradient(h*384)
    l=(.55-.65*c+.8*b)/np.sqrt(1+b*b+c*c)
    light=134+83*l+68*np.maximum(l,0)**10+35*(h-.1)+noise(36,80,x.shape)*9+noise(384,768,x.shape)*10
    write('gold',np.stack([light*1.16,light*.89,light*.53+np.maximum(light-190,0)*.7],axis=-1))
plaster();gilding();wood()

import cv2,numpy as np
D='/home/claude/assets-src/dl/'; O='/home/claude/digkeyiiz/sf/public/assets/br/'
S=1024
rng=np.random.default_rng(7)
def rd(f,s=S): return cv2.resize(cv2.imread(D+f,cv2.IMREAD_UNCHANGED),(s,s),interpolation=cv2.INTER_AREA)
def noise(beta=2.0,s=S,ax=1.0,ay=1.0,lo=0,hi=1e9,seed=None):
    r=np.random.default_rng(seed) if seed is not None else rng
    f=np.fft.fft2(r.standard_normal((s,s))); fy=np.fft.fftfreq(s)*s; fx=np.fft.fftfreq(s)*s
    k=np.sqrt((fx[None,:]*ax)**2+(fy[:,None]*ay)**2); k[0,0]=1
    g=k**(-beta/2)*(k>=lo)*(k<=hi); g[0,0]=0
    n=np.real(np.fft.ifft2(f*g)); n=(n-n.mean())/(n.std()+1e-9); return n.astype(np.float32)
def n01(n,w=2.5): return np.clip(n/(2*w)+.5,0,1)
def normal(h,strength):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*strength; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*strength
    l=1/np.sqrt(dx*dx+dy*dy+1); return -dx*l,dy*l
def pack(nx,ny,h): # BGR order for cv2: B=height G=ny R=nx
    return np.dstack([np.clip(h,0,1)*255,(ny*.5+.5)*255,(nx*.5+.5)*255]).clip(0,255).astype(np.uint8)
def fromnrm(img,h): # opengl normal map image bgr
    return np.dstack([np.clip(h,0,1)*255,img[...,1].astype(np.float32),img[...,2].astype(np.float32)]).astype(np.uint8)
def tint(img,m,sat=1.0,target=None):
    x=img[...,:3].astype(np.float32)/255
    g=x.mean(2,keepdims=True); x=g+(x-g)*sat; x=x*np.array(m,np.float32)[::-1]
    return (np.clip(x,0,1)*255).astype(np.uint8)
def flat(img,sig=120): # remove low-frequency lighting so tiling is less visible
    x=img[...,:3].astype(np.float32); p=np.tile(x,(3,3,1)); b=cv2.GaussianBlur(cv2.resize(p,(S*3//8,S*3//8)),(0,0),sig/8); b=cv2.resize(b,(S*3,S*3))[S:2*S,S:2*S]
    return np.clip(x*(x.mean((0,1))/(b+1))**.75,0,255).astype(np.uint8)
def col(h,c0,c1): 
    c0=np.array(c0[::-1],np.float32);c1=np.array(c1[::-1],np.float32); return (c0+(c1-c0)*h[...,None]).clip(0,255).astype(np.uint8)
def srgb(c): return c
# ---------------- terrain layers
A=[];N=[]
g=rd('ground037_alb_ht.png'); gn=rd('ground037_nrm_rgh.png'); A.append(tint(flat(g),(.80,.86,.72),.85)); N.append(fromnrm(gn,g[...,3]/255.))
g=rd('h_grass_albedo.png'); A.append(tint(flat(g),(.95,.95,.9),.8)); N.append(fromnrm(rd('h_grass_normal.png'),rd('h_grass_depth.png')[...,0]/255.))
g=rd('h_leaves_albedo.png'); A.append(tint(flat(g),(.66,.55,.42),.9)); N.append(fromnrm(rd('h_leaves_normal.png'),rd('h_leaves_depth.png')[...,0]/255.))
g=rd('h_sand_albedo.png'); A.append(tint(flat(g),(1.62,1.52,1.38),.95)); N.append(fromnrm(rd('h_sand_normal.png'),rd('h_sand_depth.png')[...,0]/255.))
g=rd('rock023_alb_ht.png'); A.append(tint(flat(g),(1.02,.96,.88),1.0)); N.append(fromnrm(rd('rock023_nrm_rgh.png'),g[...,3]/255.))
# asphalt
fine=noise(.4,lo=60);big=noise(2.4,hi=14);h=n01(fine*.8+big*.3); cr=np.abs(noise(2.6,lo=2,hi=60)); crack=np.clip(1-cr/.035,0,1)*np.clip(noise(2.2,hi=5)*1.2-.3,0,1)
a=col(n01(fine*.7+big*.9),(52,52,53),(104,102,99)).astype(np.float32); a*=1-.55*crack[...,None]; A.append(a.astype(np.uint8)); nx,ny=normal(h-crack*.8,1.6); N.append(pack(nx,ny,h))
# dirt track (gravel)
g=rd('h_sand_albedo.png'); peb=n01(noise(1.0,lo=30,hi=240)); a=tint(flat(g),(1.18,.98,.76),1.2).astype(np.float32)*(0.75+.5*peb[...,None]); A.append(np.clip(a,0,255).astype(np.uint8)); nx,ny=normal(peb,3.2); N.append(pack(nx,ny,peb))
cv2.imwrite(O+'terrain_color.jpg',np.vstack(A),[cv2.IMWRITE_JPEG_QUALITY,86]); cv2.imwrite(O+'terrain_normal.jpg',np.vstack(N),[cv2.IMWRITE_JPEG_QUALITY,88])
print('terrain layers',len(A),[tuple(int(v) for v in x.mean((0,1))[::-1]) for x in A])
# ---------------- structure layers (tinted by vertex colour, so near-neutral)
A=[];N=[]
def add(a,nx,ny,h): A.append(a if a.dtype==np.uint8 else np.clip(a,0,255).astype(np.uint8)); N.append(pack(nx,ny,h))
# 0 plaster with stains, drips and hairline cracks
f=noise(1.2,lo=12);b=noise(2.6,hi=12);dr=noise(1.8,ax=1.0,ay=.12,lo=6); cr=np.abs(noise(2.4,lo=2,hi=50)); crack=np.clip(1-cr/.02,0,1)*np.clip(noise(2.2,hi=4)*1.1-.6,0,1)
h=n01(f*.5+b*.3); v=n01(b*.8+f*.35+np.clip(-dr,0,9)*-.45,2.6); a=col(v,(168,162,150),(236,233,226)).astype(np.float32)*(1-.6*crack[...,None]); nx,ny=normal(h-crack*.5,2.0); add(a,nx,ny,h)
# 1 concrete with panel seams and form-tie holes
f=noise(1.0,lo=20);b=noise(2.5,hi=16);h=n01(f*.55+b*.5);yy,xx=np.mgrid[0:S,0:S]
seam=((np.minimum(xx%512,512-xx%512)<3)|(np.minimum(yy%512,512-yy%512)<3)).astype(np.float32); hole=np.zeros((S,S),np.float32)
for cx in (128,384,640,896):
    for cy in (128,384,640,896): hole=np.maximum(hole,np.clip(1-(np.hypot(xx-cx,yy-cy)-7)/2,0,1))
d=np.maximum(cv2.GaussianBlur(seam,(0,0),1.2)*1.3,hole*.8); pits=np.clip(noise(.8,lo=40)-2.1,0,1)
a=col(n01(b*.9+f*.3,2.4),(118,116,111),(186,184,178)).astype(np.float32)*(1-.45*np.clip(d+pits,0,1)[...,None]); nx,ny=normal(h*.6-d*1.4-pits,2.2); add(a,nx,ny,h)
# 2 brick
g=rd('brick_diffuse.jpg');h=rd('brick_bump.jpg')[...,0]/255.;nx,ny=normal(cv2.GaussianBlur(h,(0,0),1.0).astype(np.float32),5); add(tint(g,(.92,.80,.74),.8),nx,ny,h)
# 3 weathered wood planks
g=cv2.resize(cv2.imread(D+'hardwood2_diffuse.jpg'),(2048,1024))[:,:1024];h=cv2.resize(cv2.imread(D+'hardwood2_bump.jpg'),(2048,1024))[:,:1024,0]/255.; w=n01(noise(2.0,hi=30))[...,None]
a=tint(g,(.62,.56,.50),.55).astype(np.float32)*(.65+.6*w); nx,ny=normal(h.astype(np.float32),4); add(a,nx,ny,h)
# 4 roof tiles (overlapping rows)
r=8;c=12;u=(xx/S*c)%1;row=np.floor(yy/S*r);vv=(yy/S*r)%1;u=((xx/S*c)+.5*(row%2))%1
prof=np.sqrt(np.clip(1-(2*u-1)**2,0,1)); h=(prof*.55+.45*vv).astype(np.float32); lip=np.clip((vv-.93)/.07,0,1)
idn=rng.random((r,c+1)); ii=np.floor((xx/S*c)+.5*(row%2)).astype(int)%c; pv=idn[row.astype(int),ii]
a=col(np.clip(.35+pv*.4+n01(noise(1.6))*.35,0,1),(120,112,106),(226,216,206)).astype(np.float32)*(1-.65*lip[...,None])*(.55+.45*np.clip(prof*1.6,0,1)[...,None]); nx,ny=normal(cv2.GaussianBlur(h,(0,0),1.5),6); add(a,nx,ny,h)
# 5 corrugated steel, rust streaks
p=.5+.5*np.cos(xx/S*2*np.pi*16);h=p.astype(np.float32); rust=np.clip(noise(2.1,ax=1.0,ay=.22)*.8+noise(2.4,hi=10)*.6-.75,0,1)
base=col(n01(noise(1.5))*.5+.35,(150,152,154),(222,224,226)).astype(np.float32); ru=np.array([44,72,122],np.float32); a=base*(1-rust[...,None]*.85)+ru*(rust[...,None]*.85); a*=(.8+.2*p[...,None]); nx,ny=normal(h,9); add(a,nx,ny,h)
# 6 floor tiles / worn cement
t=128;e=np.minimum(np.minimum(xx%t,t-xx%t),np.minimum(yy%t,t-yy%t));gr=np.clip(1-(e-1.5)/1.5,0,1);tid=rng.random((8,8));tv=tid[(yy//t),(xx//t)]
a=col(np.clip(.35+tv*.25+n01(noise(2.0))*.45,0,1),(138,132,122),(222,216,206)).astype(np.float32)*(1-.5*gr[...,None]);h=(1-gr+n01(noise(1.4))*.15).astype(np.float32);nx,ny=normal(h,1.6);add(a,nx,ny,h)
# 7 painted / bare metal, scratches
sc=np.clip(noise(.9,ax=.15,ay=1.0,lo=20)-1.7,0,1);b=noise(2.2,hi=40);h=n01(b*.3+noise(.8,lo=60)*.2);rust=np.clip(noise(2.2)*.9-1.25,0,1)
a=col(n01(b*.7,2.6),(178,178,178),(232,232,232)).astype(np.float32);a=a*(1-rust[...,None]*.7)+np.array([48,74,116],np.float32)*rust[...,None]*.7+sc[...,None]*22;nx,ny=normal(h,1.0);add(a,nx,ny,h)
cv2.imwrite(O+'struct_color.jpg',np.vstack(A),[cv2.IMWRITE_JPEG_QUALITY,84]); cv2.imwrite(O+'struct_normal.jpg',np.vstack(N),[cv2.IMWRITE_JPEG_QUALITY,86])
# ---------------- sky: upper hemisphere of a CC0 HDRI, invertible range compression
hd=cv2.imread(D+'table_mountain_4k.hdr',cv2.IMREAD_UNCHANGED).astype(np.float32);H,W=hd.shape[:2];lum=hd@np.array([.0722,.7152,.2126],np.float32)
yy2,xx2=np.unravel_index(np.argmax(cv2.GaussianBlur(lum,(0,0),3)),lum.shape);print('hdr',hd.shape,'sun u,elev',xx2/W,90-yy2/H*180,'max',lum.max(),'median sky',np.median(lum[:H//2]))
up=hd[:int(H*.5)]; up=up/np.median(lum[:H//2]); up=np.minimum(up,14); e=np.sqrt(up/(1+up)); cv2.imwrite(O+'sky.jpg',(cv2.resize(e,(4096,1024),interpolation=cv2.INTER_AREA)*255).clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,90])
cv2.imwrite(O+'water_normal.jpg',cv2.resize(cv2.imread(D+'waternormals.jpg'),(512,512)),[cv2.IMWRITE_JPEG_QUALITY,88])

prev=np.hstack([cv2.resize(np.vstack([cv2.imread(O+'terrain_color.jpg'),np.zeros((S,S,3),np.uint8)]),(180,1440)),cv2.resize(np.vstack([cv2.imread(O+'terrain_normal.jpg'),np.zeros((S,S,3),np.uint8)]),(180,1440)),cv2.resize(cv2.imread(O+'struct_color.jpg'),(180,1440)),cv2.resize(cv2.imread(O+'struct_normal.jpg'),(180,1440))])
sky=cv2.resize(cv2.imread(O+'sky.jpg'),(720,180));prev=np.vstack([sky,prev]);cv2.imwrite('/tmp/claude-0/s/313524085105/scratchpad/tex.jpg',prev)

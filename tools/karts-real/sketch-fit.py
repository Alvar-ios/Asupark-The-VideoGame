import json, numpy as np
from PIL import Image
im=np.array(Image.open('/mnt/user-data/uploads/5ed251e7-image.png').convert('RGB')).astype(int)
r,g,b=im[...,0],im[...,1],im[...,2]
red=(r>180)&(g<80)&(b<80)
ys,xs=np.nonzero(red); P=np.stack([xs,ys],1).astype(float)
rng=np.random.default_rng(0); P=P[rng.choice(len(P),min(900,len(P)),replace=False)]
nodes=np.array(json.load(open('genk_nodes.json')),float)
# densify centreline
Q=[]; n=len(nodes)
for i in range(n):
    a=nodes[i]; c=nodes[(i+1)%n]; L=np.linalg.norm(c-a); k=max(1,int(L/2))
    for t in np.linspace(0,1,k,endpoint=False): Q.append(a+(c-a)*t)
Q=np.array(Q)
def nn(A,B):
    d=((A[:,None,:]-B[None,:,:])**2).sum(-1); return np.sqrt(d.min(1)), d.argmin(1)
def score(T): return nn(T(P),Q)[0].mean()
best=None
for ang in np.arange(0,360,10):
    th=np.deg2rad(ang)
    R=np.array([[np.cos(th),-np.sin(th)],[np.sin(th),np.cos(th)]])
    Pc=P-P.mean(0); Qc=Q-Q.mean(0)
    s0=np.sqrt((Qc**2).sum(1).mean()/(Pc**2).sum(1).mean())
    # ICP similitud (escala, rotación, traslación)
    s=s0; Rr=R; t=Q.mean(0)-s*Rr@P.mean(0)
    for it in range(40):
        X=s*(P@Rr.T)+t
        _,idx=nn(X,Q); M=Q[idx]
        mx=X.mean(0); my=M.mean(0); Xc=X-mx; Mc=M-my
        U,S,Vt=np.linalg.svd(Mc.T@Xc)
        Rd=U@Vt
        if np.linalg.det(Rd)<0: continue
        s=np.trace(np.diag(S)@np.eye(2))/(Xc**2).sum()*s  # aproximado
        Rr=Rd@Rr; t=my-s*(mx-0)  # recalcula traslación
        t=my-s*Rr@P.mean(0)
    sc=nn(s*(P@Rr.T)+t,Q)[0].mean()
    if best is None or sc<best[0]: best=(sc,s,Rr.copy(),t.copy())
sc,s,Rr,t=best
print('err medio px-> m (nodos en m):',round(sc,2),'escala',round(s,3))
np.save('fit.npy',np.concatenate([np.array([s]),Rr.ravel(),t]))

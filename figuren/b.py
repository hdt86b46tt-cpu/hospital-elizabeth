import numpy as np,cv2,numba as nb
S='/tmp/claude-0/s/960392562722/scratchpad/nico/'
@nb.njit(cache=True)
def rast(P,A,I,W,H):
    # P: xy in pixel, z larger is nearer; A: attributes per vertex
    z=np.full((H,W),-1e9,np.float32);o=np.zeros((H,W,A.shape[1]),np.float32)
    for t in range(len(I)):
        a,b,c=I[t];x0,y0=P[a,0],P[a,1];x1,y1=P[b,0],P[b,1];x2,y2=P[c,0],P[c,1];d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(d)<1e-12:continue
        for y in range(max(0,int(np.floor(min(y0,y1,y2)))),min(H-1,int(np.ceil(max(y0,y1,y2))))+1):
            for x in range(max(0,int(np.floor(min(x0,x1,x2)))),min(W-1,int(np.ceil(max(x0,x1,x2))))+1):
                w1=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/d;w2=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/d;w0=1-w1-w2
                if w0<-1e-4 or w1<-1e-4 or w2<-1e-4:continue
                q=w0*P[a,2]+w1*P[b,2]+w2*P[c,2]
                if q>z[y,x]:
                    z[y,x]=q
                    for k in range(A.shape[1]):o[y,x,k]=w0*A[a,k]+w1*A[b,k]+w2*A[c,k]
    return z,o
if __name__=='__main__':
    D=np.load(S+'hoch.npz');V,N,I=D['V'],D['N'],D['I'];im=cv2.imread(S+'../neu/61d9/image.0.png');h,w=im.shape[:2]
    # person mask
    g=cv2.GaussianBlur(im,(0,0),2).astype(int);d=np.abs(g-np.array([122,120,120])).sum(2);sat=g.max(2)-g.min(2);gm=np.full((h,w),cv2.GC_PR_BGD,'u1');gm[(sat>22)|(d>75)]=cv2.GC_PR_FGD;gm[:12]=gm[:,:200]=gm[:,-200:]=0;gm[-20:]=0;gm[(sat<9)&(d<45)]=cv2.GC_BGD
    cv2.grabCut(im,gm,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK);M=((gm==1)|(gm==3)).astype('u1');nL,lb,st,_=cv2.connectedComponentsWithStats(M);M=(lb==1+st[1:,4].argmax()).astype('u1');cv2.imwrite(S+'maske.png',M*255)
    ys,xs=np.where(M);print('bild bbox',xs.min(),xs.max(),ys.min(),ys.max())
    # affine from boxes, then refined by silhouette overlap
    s0=(ys.max()-ys.min())/(V[:,1].max()-V[:,1].min());p=np.array([s0,s0,(xs.min()+xs.max())/2,ys.min()+s0*V[:,1].max()],float)
    def pr(p):return np.stack([V[:,0]*p[0]+p[2],p[3]-V[:,1]*p[1],V[:,2]],1).astype('f4')
    def iou(p):
        z,_=rast(pr(p)/np.array([4,4,1],'f4'),N[:,:1],I,w//4,h//4);a=z>-1e8;b=M[::4,::4][:h//4,:w//4]>0;return (a&b).sum()/(a|b).sum()
    best=iou(p);st=np.array([12,12,6,6.])
    for r in range(4):
        for k in range(4):
            for s in(1,-1):
                while 1:
                    q=p.copy();q[k]+=s*st[k];v=iou(q)
                    if v>best+1e-5:best,p=v,q
                    else:break
        st/=2
    print('iou',best,p);np.save(S+'affin.npy',p);z,o=rast(pr(p),N,I,w,h);sh=(np.clip(o[...,2]*.6+o[...,1]*.3+.1,0,1)*255).astype('u1');sh[z<-1e8]=0;np.savez_compressed(S+'vorn.npz',z=z,n=o);cv2.imwrite(S+'form2.png',sh)
    e=cv2.Canny(sh,60,140);ov=im.copy();ov[e>0]=(0,255,255);cv2.imwrite(S+'ov.png',ov[0:760,300:860])

import numpy as np,cv2
S='/tmp/claude-0/s/960392562722/scratchpad/nico/'
im=cv2.imread(S+'../neu/557c/image.0.png');g=cv2.GaussianBlur(im,(0,0),1.0).astype(int);h,w=im.shape[:2]
# white on white: the shoes need the finer threshold
d=253-g.min(2);sat=g.max(2)-g.min(2);print('ecke',im[5:30,5:30].reshape(-1,3).mean(0),im[1510:1530,500:640].reshape(-1,3).mean(0))
m=(d>38)|(sat>16);m[1380:1505]=(d[1380:1505]>9)|(sat[1380:1505]>7);m=m.astype('u1');m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7)));n,l,s,_=cv2.connectedComponentsWithStats(m);m=(l==1+s[1:,4].argmax()).astype('u1');inv=1-m;n,l,s,_=cv2.connectedComponentsWithStats(inv)
for i in range(1,n):
    if s[i,4]<2500:m[l==i]=1
cv2.imwrite(S+'maske_t.png',m*255)
a=cv2.imread(S+'../neu/61d9/image.0.png');M=cv2.imread(S+'maske.png',0)
def show(i,k):
    o=i.copy();o[k==0]=(255,0,255);return o
def runs(r):
    e=np.flatnonzero(np.diff(np.r_[0,r.astype(int),0]));return [(int(e[i]),int(e[i+1]-1)) for i in range(0,len(e),2) if e[i+1]-e[i]>14]
z=np.load(S+'vorn.npz')['z']>-1e8
for y in(160,200,230,260,300,400,500,600,700,735,760,800,830,845,860,900,1000,1100,1200,1300,1380,1450,1480):print(y,'netz',runs(z[y]),'nico',runs(M[y]>0),'tarek',runs(m[y]>0))
cv2.imwrite(S+'masken.jpg',np.hstack([show(a,M),show(im,m)]))

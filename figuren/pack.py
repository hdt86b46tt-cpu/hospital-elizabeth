import numpy as np,base64,json,cv2,sys
S='/tmp/claude-0/s/960392562722/scratchpad/nico/'
for n in 'nico tarek flo wirt gast1 gast3 doktor'.split():
    d=np.load(S+'fertig/'+n+'.npz');V,N,U,I=d['V'],d['N'],d['UV'],d['I'];lo=V.min(0);sc=(V.max(0)-lo).max();b=np.round((V-lo)/sc*65535).astype('<u2').tobytes();c=np.round(np.clip(N,-1,1)*127).astype('i1');c=np.c_[c,np.zeros(len(c),'i1')].tobytes();u=np.round(np.clip(U,0,1)*65535).astype('<u2').tobytes();i=I.astype('<u4').tobytes();e=lambda x:base64.b64encode(x).decode()
    json.dump(dict(lo=lo.tolist(),s=float(sc),p=e(b),n=e(c),u=e(u),i=e(i)),open(S+'schau/'+n+'.json','w'))
    for k,q in(('a',92),('n',90)):cv2.imwrite(S+f'schau/{n}_{k}.jpg',cv2.imread(S+f'fertig/{n}_{k}.png'),[1,q])
    r=cv2.imread(S+f'fertig/{n}_r.png',0);cv2.imwrite(S+f'schau/{n}_r.jpg',cv2.resize(r,(1024,1024)),[1,85])

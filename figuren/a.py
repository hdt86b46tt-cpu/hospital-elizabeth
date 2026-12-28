import json,struct,numpy as np,fast_simplification as fs
from PIL import Image
S='/tmp/claude-0/s/960392562722/scratchpad/'
b=open(S+'neu/3cb0/model.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];t={5126:'f4',5125:'u4',5123:'u2'}[a['componentType']];return np.frombuffer(B,t,a['count']*c,o).reshape(-1,c)
p=j['meshes'][0]['primitives'][0];V=acc(p['attributes']['POSITION']).copy();I=acc(p['indices']).reshape(-1,3).astype('u4')
f=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]);N=np.zeros_like(V)
for k in range(3):
    for c in range(3):N[:,c]+=np.bincount(I[:,k],f[:,c],len(V)).astype('f4')
N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
np.savez(S+'nico/hoch.npz',V=V,N=N,I=I.astype('i4'))
v,t=fs.simplify(V,I.astype('i4'),target_count=60000);np.savez(S+'nico/lod0.npz',V=v,I=t);print(V.shape,I.shape,v.shape,t.shape)
# depth picture from the front (+z) to align with the photo
H=1200;z=np.full((H,H),-9.,'f4');px=((V[:,0]/2+.5)*H).astype(int);py=((.5-V[:,1]/2)*H).astype(int);np.maximum.at(z,(py,px),V[:,2]);m=z>-8;sh=np.zeros((H,H));np.maximum.at(sh,(py,px),np.where(V[:,2]>z[py,px]-.004,N[:,2]*200+40,0))
im=Image.open(S+'neu/61d9/image.0.png').convert('RGB');print(im.size);a=np.asarray(im).astype(int);bg=a[5:40,5:40].reshape(-1,3).mean(0);print('bg',bg)
ys,xs=np.where(m);print('netz bbox',xs.min()/H*2-1,xs.max()/H*2-1,1-ys.min()/H*2,1-ys.max()/H*2)
Image.fromarray(sh.astype('u1')).save(S+'nico/form.png')

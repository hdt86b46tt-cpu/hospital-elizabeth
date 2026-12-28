# mix.py : sound of the film from the event logs of the recorder, the spoken lines and recordings. No synthesised tones.
import json,sys,numpy as np,subprocess,glob,os
S='/tmp/claude-0/s/960392562722/scratchpad/';SR=48000;R=np.random.default_rng(5)
def dec(f,ch=1,sr=SR):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac',str(ch),'-ar',str(sr),'-'],capture_output=True).stdout;return np.frombuffer(b,'f4').copy()
def filt(x,lo,hi):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);H=1/np.sqrt(1+(f/hi)**6)
    if lo:H*=1/np.sqrt(1+(lo/np.maximum(f,1))**6)
    return np.fft.irfft(X*H,len(x)).astype('f4')
def fit(x,rms):return x*(rms/max(1e-6,np.sqrt((x**2).mean())))
def raum(x,t60,wet,seed=1):
    # early and late reflections of a room as decaying noise
    q=np.random.default_rng(seed);n=int(t60*SR);h=q.standard_normal(n)*np.exp(-6.9*np.arange(n)/n)*np.clip((np.arange(n)/SR-.006)/.01,0,1);h=filt(h.astype('f4'),180,4200);h/=np.sqrt((h**2).sum());L=len(x)+n;m=1<<int(np.ceil(np.log2(L)));y=np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(h,m),m)[:len(x)];return x+wet*y.astype('f4')
SEG=dict(step_hard=[6,.5],step_wood=[6,.5],step_leaf=[6,.5],cloth=[6,.6]);C={}
def snd(n):
    if n not in C:C[n]=dec(f'{S}game/snd/{n}.mp3')
    return C[n]
def rate(x,r):return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x).astype('f4') if r!=1 else x
def murmeln(n):
    # the other guests: many real sentences at once, none of them to be made out
    src=[dec(f) for f in sorted(glob.glob(S+'tts/ref/*.wav')) if '_' not in f];out=np.zeros((2,n),'f4')
    for v in range(11):
        pan=R.uniform(.2,.8);p=int(R.uniform(0,3)*SR);r=R.uniform(.88,1.04)
        while p<n:
            x=src[R.integers(len(src))];a=R.integers(0,len(x)//2);x=rate(x[a:a+int(R.uniform(1.4,4)*SR)],r);k=1200;x=x.copy();x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);x=fit(x,.05*R.uniform(.5,1.1));e=min(n,p+len(x));out[0,p:e]+=x[:e-p]*np.cos(pan*1.57);out[1,p:e]+=x[:e-p]*np.sin(pan*1.57);p+=len(x)+int(R.uniform(.2,2.6)*SR)
    return np.stack([raum(filt(c,140,1500),.9,1.6,3+i) for i,c in enumerate(out)])
def rausch(n,bands):
    o=np.zeros(n,'f4')
    for lo,hi,a in bands:o+=fit(filt(R.standard_normal(n).astype('f4'),lo,hi),a)
    return o
def lfo(n,sp,d):
    k=max(4,int(n/SR*sp));return np.interp(np.arange(n),np.linspace(0,n,k),1+d*R.uniform(-1,1,k)).astype('f4')
def fahren(n):
    e=np.stack([rausch(n,[(28,75,.050),(75,170,.026),(170,520,.012),(600,1800,.0045)]) for _ in range(2)]);m=rausch(n,[(28,170,.05)]);return (e*.55+m*.6)*lfo(n,.7,.16)
V=json.load(open(S+'game/snd/stimmen.json'))['l']
def szene(z,scenes=None):
    L=json.load(open(f'{S}rec/{z}.json'));n=int(L['n']/L['fps']*SR);o=np.zeros((2,n),'f4');vo=np.zeros(n,'f4');duck=np.ones(n,'f4');ev=L['log']
    def put(x,t,g=1,pan=.5):
        a=int(t*SR);x=x[:max(0,n-a)];o[0,a:a+len(x)]+=x*g*np.cos(pan*1.57)*1.41;o[1,a:a+len(x)]+=x*g*np.sin(pan*1.57)*1.41
    am=[(e['t'],e['n']) for e in ev if e['k']=='amb']+[(n/SR,None)]
    for (a,k),(b,_) in zip(am,am[1:]):
        i,j=int(a*SR),min(n,int((b+.8)*SR));m=j-i
        if not k or m<SR//4:continue
        if k=='bar':y=fit(murmeln(m),.030)+np.stack([rausch(m,[(60,400,.0016)])]*2)
        elif k=='auto':y=fahren(m)
        else:w=snd('wald');y=np.tile(w,1+m//len(w)+1)[SR//2:SR//2+m]*.30;y=np.stack([y,np.roll(y,4000)])
        f=min(m//2,int(.8*SR));w=np.ones(m,'f4');w[:f]=np.linspace(0,1,f);w[-f:]=np.linspace(1,0,f);o[:,i:j]+=y[:,:m]*w
        if k=='bar':  # somebody puts a glass down, a chair moves
            t=a+1.5
            while t<b-1:
                put(raum(filt(rate(snd('casing'),R.uniform(.62,.8)),300,3800),.8,.7),t,.05*R.uniform(.5,1),R.uniform(.15,.85));t+=R.uniform(1.6,4.6)
    if z=='zaun':w=snd('wald');y=np.tile(w,2+n//len(w))[:n]*.36;o+=np.stack([y,np.roll(y,4000)])
    for e in ev:
        if e['k']=='sfx':
            nm,g,*r=e['a']+[1];r=r[0] if r and isinstance(r[0],dict) else {}
            u=json.load(open(S+'game/snd/user.json'))
            if nm=='step_leaf':i=R.integers(10);q=u[f'lauf{i}'];x=snd('user')[int(q[0]*SR):int((q[0]+q[1])*SR)];g*=1.7
            else:
                if not os.path.exists(f'{S}game/snd/{nm}.mp3'):continue
                x=snd(nm)
                if nm in SEG:c,d=SEG[nm];i=R.integers(c);x=x[int(i*d*SR):int((i+1)*d*SR)]
            if 'von' in r or 'bis' in r:
                x=x[int(r.get('von',0)*SR):int(r.get('bis',99)*SR)].copy();q=240;x[:q]*=np.linspace(0,1,q);x[-q:]*=np.linspace(1,0,q)
            x=rate(x,r.get('rate',1));p=r.get('pos');d=1
            if p:d=min(1,2.2/max(1,abs(p[2]-45)/3))
            put(raum(x,.5,.25),e['t'],g*d*.8)
        elif e['k']=='vo':
            x=dec(f"{S}tts/fin/{e['i']:02d}.wav");w=V[e['i']]['w'];x=raum(x,.42 if z=='bar' else .22 if z=='fahrt' else .3,.0 if w=='ich' else {'bar':.20,'fahrt':.10}.get(z,.08));a=int(e['t']*SR);x=x[:n-a];vo[a:a+len(x)]+=x*.95;duck[max(0,a-4000):a+len(x)]=.62
    k=np.ones(4800)/4800;duck=np.convolve(np.pad(duck,(4800,4800),mode='edge'),k,'same')[4800:-4800].astype('f4');return o*duck+vo
if __name__=='__main__':
    import wave
    Z=sys.argv[1:];y=np.concatenate([szene(z) for z in Z],1);y=np.tanh(y*1.05);p=np.abs(y).max();print('Spitze',p,'Laenge',y.shape[1]/SR);d=(np.clip(y,-1,1)*32000).astype('<i2').T.tobytes();w=wave.open(S+'rec/ton.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(d)

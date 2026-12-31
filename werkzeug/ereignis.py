# puts the hand-tuned car sounds into fresh recordings, taken from the last good set
import json
S='/tmp/claude-0/s/960392562722/scratchpad/rec/';K=('autotuer','autoradio','"click"','slam');w=lambda e:any(k in json.dumps(e) for k in K)
for z in('str','fahrt'):
    a=json.load(open(S+'alt4/'+z+'.json'));n=json.load(open(S+z+'.json'));print(z,'alt n',a['n'],'neu n',n['n'],'neu roh',[e for e in n['log'] if w(e)])
    n['log']=sorted([e for e in n['log'] if not w(e)]+[e for e in a['log'] if w(e)],key=lambda e:e['t']);json.dump(n,open(S+z+'.json','w'),ensure_ascii=False)
    va=[(e['t'],e['text'][:20]) for e in a['log'] if e['k']=='vo'];vn=[(e['t'],e['text'][:20]) for e in n['log'] if e['k']=='vo'];print('Zeiten gleich' if va==vn else ('ANDERS',va,vn))

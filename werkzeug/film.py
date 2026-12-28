# joins the recorded pieces, mixes the sound, writes film/vorher.mp4 and film/vorher.json
import json,subprocess as sp,os,sys
S='/tmp/claude-0/s/960392562722/scratchpad/';os.chdir(S+'rec');Z=['bar','str','fahrt','zaun']
n1=json.load(open('bar.json'));n2=json.load(open('bar_888.json'));n1=n1;
if 'ganz' not in n2:n2['n']+=888;n2['ganz']=1;json.dump(n2,open('bar.json.neu','w'));os.replace('bar.json.neu','bar.json')
open('l.txt','w').write("file 'bar.mp4'\nfile 'bar_888.mp4'\n"+''.join(f"file '{z}.mp4'\n" for z in Z[1:]))
s=[];k=[0];t0=0
for z in Z:
    J=json.load(open(z+'.json'))
    if t0:k.append(round(t0,2))
    for e in J['log']:
        if e['k']=='szene' and e['t']>.1:break
        if e['k']=='beat' and e['t']>1.5:k.append(round(t0+e['t'],2))
        if e['k']=='vo':s.append([round(t0+e['t'],2),round(t0+e['t']+e['d']+.12,2),e['who'],e['text']])
    t0+=J['n']/J['fps'];print(z,J['n'],round(t0,2))
k=[a for i,a in enumerate(k) if not i or a-k[i-1]>1.2];os.makedirs(S+'game/film',exist_ok=True);json.dump(dict(k=k,s=s),open(S+'game/film/vorher.json','w'),ensure_ascii=False,separators=(',',':'));print('Kapitel',k)
sp.run(['python3',S+'tools/mix.py',*Z],check=1)
sp.run(['ffmpeg','-y','-v','error','-f','concat','-i','l.txt','-i','ton.wav','-map','0:v','-map','1:a','-af','loudnorm=I=-17:TP=-1.5:LRA=11,alimiter=limit=0.8:level=0','-ar','48000','-c:v','libx264','-preset','veryfast','-crf','14','-profile:v','high','-level','4.0','-pix_fmt','yuv420p','-g','48','-c:a','aac','-b:a','128k','-movflags','+faststart',S+'rec/gross.mp4'],check=1)
print(os.path.getsize(S+'rec/gross.mp4')/1e6,'MB');sp.run('ffprobe -v error -show_entries format=duration:stream=codec_name,duration,width -of compact '+S+'rec/gross.mp4',shell=1)
